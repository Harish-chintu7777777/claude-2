# agui_adapter.py
"""
AGUI Adapter: Converts Claude agent + MCP interactions into AGUI events.
This adapter wraps the existing FastMCPAgent and emits AGUI-compliant events.
"""

import asyncio
import json
import uuid
from typing import AsyncGenerator, Dict, Any, Optional
from datetime import datetime

from ag_ui.core import (
    EventType,
    RunStartedEvent,
    RunFinishedEvent,
    RunErrorEvent,
    TextMessageStartEvent,
    TextMessageContentEvent,
    TextMessageEndEvent,
    ToolCallStartEvent,
    ToolCallResultEvent,
    StateSnapshotEvent,
    StateDeltaEvent,
    RunAgentInput,
    UserMessage,
    AssistantMessage,
    ToolMessage,
)

from anthropic import Anthropic
from anthropic.types import MessageParam
from agent.config import Config
import logging

logger = logging.getLogger(__name__)


class AGUIFastMCPAdapter:
    """
    Adapter that integrates FastMCPAgent with AGUI Protocol.
    Streams AGUI events during agent execution.
    """
    
    def __init__(self, mcp_session):
        """
        Initialize the AGUI adapter.
        
        Args:
            mcp_session: Connected MCP session (from FastMCPAgent)
        """
        self.mcp_session = mcp_session
        self.anthropic_client = Anthropic(api_key=Config.ANTHROPIC_API_KEY)
        self.tools = []
        self.conversation_history = []
        logger.info("AGUI Adapter initialized")
    
    async def load_tools(self):
        """Load tools from MCP server."""
        tools_result = await self.mcp_session.list_tools()
        self.tools = [
            {
                "name": tool.name,
                "description": tool.description,
                "input_schema": tool.inputSchema
            }
            for tool in tools_result.tools
        ]
        logger.info(f"Loaded {len(self.tools)} tools from MCP server")
    
    async def run_agent(
        self,
        user_message: str,
        user_id: str,
        thread_id: str,
        run_id: Optional[str] = None,
        state: Optional[Dict[str, Any]] = None
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """
        Run the agent and stream AGUI events.
        
        Args:
            user_message: User's input message
            user_id: Current user ID
            thread_id: Conversation thread ID
            run_id: Optional run ID (generated if not provided)
            state: Optional initial state
            
        Yields:
            AGUI events as dictionaries
        """
        if not run_id:
            run_id = f"run_{uuid.uuid4().hex[:12]}"
        
        if state is None:
            state = {"user_id": user_id}
        
        try:
            # Emit RUN_STARTED event
            yield {
                "type": EventType.RUN_STARTED,
                "thread_id": thread_id,
                "run_id": run_id,
                "timestamp": int(datetime.now().timestamp() * 1000),
                "input": {
                    "user_message": user_message,
                    "user_id": user_id
                }
            }
            
            # Add user message to history
            self.conversation_history.append({
                "role": "user",
                "content": user_message
            })
            
            # Initial state snapshot
            yield {
                "type": EventType.STATE_SNAPSHOT,
                "snapshot": state,
                "timestamp": int(datetime.now().timestamp() * 1000)
            }
            
            # Call Claude API and stream response
            async for event in self._process_claude_interaction(
                user_id, thread_id, run_id, state
            ):
                yield event
            
            # Emit RUN_FINISHED event
            yield {
                "type": EventType.RUN_FINISHED,
                "thread_id": thread_id,
                "run_id": run_id,
                "timestamp": int(datetime.now().timestamp() * 1000),
                "result": {"success": True}
            }
            
        except Exception as e:
            logger.error(f"Error in run_agent: {e}", exc_info=True)
            # Emit RUN_ERROR event
            yield {
                "type": EventType.RUN_ERROR,
                "message": str(e),
                "code": "AGENT_ERROR",
                "timestamp": int(datetime.now().timestamp() * 1000)
            }
    
    async def _process_claude_interaction(
        self,
        user_id: str,
        thread_id: str,
        run_id: str,
        state: Dict[str, Any]
    ) -> AsyncGenerator[Dict[str, Any], None]:
        """Process Claude API interaction and emit events."""
        
        # Call Claude API
        response = self.anthropic_client.messages.create(
            model=Config.MODEL_NAME,
            max_tokens=Config.MAX_TOKENS,
            system=Config.get_system_prompt(),
            messages=self.conversation_history,
            tools=self.tools if self.tools else None,
            stream=False  # We'll stream manually for AGUI events
        )
        
        # Process tool use loop
        while any(block.type == "tool_use" for block in response.content):
            # Add assistant response to history
            self.conversation_history.append({
                "role": "assistant",
                "content": response.content
            })
            
            # Process tool calls
            tool_results = []
            for block in response.content:
                if block.type == "tool_use":
                    # Emit TOOL_CALL_START
                    tool_call_id = f"tc_{uuid.uuid4().hex[:8]}"
                    yield {
                        "type": EventType.TOOL_CALL_START,
                        "tool_call_id": tool_call_id,
                        "tool_call_name": block.name,
                        "timestamp": int(datetime.now().timestamp() * 1000)
                    }
                    
                    # Execute tool
                    arguments = block.input.copy()
                    if block.name != "switch_user":
                        arguments["user_id"] = user_id
                    
                    result = await self.mcp_session.call_tool(block.name, arguments)
                    result_text = result.content[0].text if result.content else "{}"
                    
                    # Update state if tool modifies data
                    if block.name == "get_account_balance":
                        try:
                            result_data = json.loads(result_text)
                            if result_data.get("success"):
                                state["balance"] = result_data.get("balance")
                        except:
                            pass
                    
                    # Emit TOOL_CALL_RESULT
                    yield {
                        "type": EventType.TOOL_CALL_RESULT,
                        "message_id": f"msg_{uuid.uuid4().hex[:8]}",
                        "tool_call_id": tool_call_id,
                        "content": result_text,
                        "role": "tool",
                        "timestamp": int(datetime.now().timestamp() * 1000)
                    }
                    
                    tool_results.append({
                        "type": "tool_result",
                        "tool_use_id": block.id,
                        "content": result_text
                    })
            
            # Emit STATE_SNAPSHOT after tool execution
            yield {
                "type": EventType.STATE_SNAPSHOT,
                "snapshot": state,
                "timestamp": int(datetime.now().timestamp() * 1000)
            }
            
            # Add tool results to history
            self.conversation_history.append({
                "role": "user",
                "content": tool_results
            })
            
            # Continue conversation
            response = self.anthropic_client.messages.create(
                model=Config.MODEL_NAME,
                max_tokens=Config.MAX_TOKENS,
                system=Config.get_system_prompt(),
                messages=self.conversation_history,
                tools=self.tools if self.tools else None,
                stream=False
            )
        
        # Extract and stream final text response
        final_text = ""
        for block in response.content:
            if block.type == "text":
                final_text += block.text
        
        if final_text:
            message_id = f"msg_{uuid.uuid4().hex[:8]}"
            
            # Emit TEXT_MESSAGE_START
            yield {
                "type": EventType.TEXT_MESSAGE_START,
                "message_id": message_id,
                "role": "assistant",
                "timestamp": int(datetime.now().timestamp() * 1000)
            }
            
            # Stream text content (simulate streaming for better UX)
            words = final_text.split()
            for i, word in enumerate(words):
                delta = word + (" " if i < len(words) - 1 else "")
                yield {
                    "type": EventType.TEXT_MESSAGE_CONTENT,
                    "message_id": message_id,
                    "delta": delta,
                    "timestamp": int(datetime.now().timestamp() * 1000)
                }
                # Small delay for streaming effect
                await asyncio.sleep(0.03)
            
            # Emit TEXT_MESSAGE_END
            yield {
                "type": EventType.TEXT_MESSAGE_END,
                "message_id": message_id,
                "timestamp": int(datetime.now().timestamp() * 1000)
            }
            
            # Add to history
            self.conversation_history.append({
                "role": "assistant",
                "content": final_text
            })
    
    def reset_conversation(self):
        """Reset conversation history."""
        self.conversation_history = []
        logger.info("Conversation history reset")
