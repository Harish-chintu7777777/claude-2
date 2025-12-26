# ag_ui_server.py
"""
AG-UI FastAPI Server
Provides AGUI-compliant endpoints for the customer support agent.
Streams events via Server-Sent Events (SSE).
"""

import asyncio
import json
import logging
from contextlib import asynccontextmanager
from typing import Optional
from pathlib import Path

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from sse_starlette.sse import EventSourceResponse

from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

from agui_adapter import AGUIFastMCPAdapter
from agent.config import Config

# Configure logging
logging.basicConfig(
    level=getattr(logging, Config.LOG_LEVEL),
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Global MCP session and adapter
mcp_session = None
stdio_ctx = None
agui_adapter = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for FastAPI app."""
    global mcp_session, stdio_ctx, agui_adapter
    
    # Startup: Connect to MCP server
    logger.info("Starting AG-UI server...")
    server_script = Path(__file__).parent / "mcp_server_fastmcp.py"
    
    server_params = StdioServerParameters(
        command="python",
        args=[str(server_script)],
        env=None
    )
    
    # Connect via stdio
    stdio_ctx = stdio_client(server_params)
    read, write = await stdio_ctx.__aenter__()
    
    # Create session
    mcp_session = ClientSession(read, write)
    await mcp_session.__aenter__()
    await mcp_session.initialize()
    
    # Create AGUI adapter
    agui_adapter = AGUIFastMCPAdapter(mcp_session)
    await agui_adapter.load_tools()
    
    logger.info("✓ AG-UI server started successfully")
    
    yield
    
    # Shutdown: Disconnect from MCP server
    logger.info("Shutting down AG-UI server...")
    if mcp_session:
        await mcp_session.__aexit__(None, None, None)
    if stdio_ctx:
        await stdio_ctx.__aexit__(None, None, None)
    logger.info("✓ AG-UI server shut down")


# Create FastAPI app
app = FastAPI(
    title="Customer Support AG-UI Server",
    description="AGUI-compliant server for customer support agent",
    version="1.0.0",
    lifespan=lifespan
)

# Configure CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://localhost:3000"],  # Vite default
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Request models
class ChatRequest(BaseModel):
    message: str
    user_id: str = "user_001"
    thread_id: Optional[str] = None


class ResetRequest(BaseModel):
    thread_id: str


# Routes
@app.get("/")
async def root():
    """Health check endpoint."""
    return {
        "status": "ok",
        "service": "AG-UI Customer Support Server",
        "version": "1.0.0",
        "agui_protocol": "v1"
    }


@app.get("/api/health")
async def health():
    """Detailed health check."""
    return {
        "status": "healthy",
        "mcp_connected": mcp_session is not None,
        "tools_loaded": len(agui_adapter.tools) if agui_adapter else 0,
        "timestamp": asyncio.get_event_loop().time()
    }


@app.post("/api/chat")
async def chat(request: ChatRequest):
    """
    Main chat endpoint that streams AG-UI events.
    Uses Server-Sent Events (SSE) for streaming.
    """
    if not agui_adapter:
        raise HTTPException(status_code=503, detail="MCP server not connected")
    
    thread_id = request.thread_id or f"thread_{asyncio.get_event_loop().time()}"
    logger.info(f"Chat request: user={request.user_id}, thread={thread_id}")
    
    async def event_generator():
        """Generator that yields SSE events."""
        try:
            async for event in agui_adapter.run_agent(
                user_message=request.message,
                user_id=request.user_id,
                thread_id=thread_id
            ):
                # Convert event to SSE format
                event_data = json.dumps(event)
                yield {
                    "event": event.get("type", "message"),
                    "data": event_data
                }
                
        except Exception as e:
            logger.error(f"Error in event generator: {e}", exc_info=True)
            # Send error event
            error_event = {
                "type": "RUN_ERROR",
                "message": str(e),
                "code": "SERVER_ERROR"
            }
            yield {
                "event": "RUN_ERROR",
                "data": json.dumps(error_event)
            }
    
    return EventSourceResponse(event_generator())


@app.post("/api/reset")
async def reset_conversation(request: ResetRequest):
    """Reset conversation history for a thread."""
    if not agui_adapter:
        raise HTTPException(status_code=503, detail="MCP server not connected")
    
    agui_adapter.reset_conversation()
    logger.info(f"Conversation reset for thread: {request.thread_id}")
    
    return {
        "success": True,
        "message": "Conversation reset successfully",
        "thread_id": request.thread_id
    }


@app.get("/api/tools")
async def list_tools():
    """List available MCP tools."""
    if not agui_adapter:
        raise HTTPException(status_code=503, detail="MCP server not connected")
    
    return {
        "tools": agui_adapter.tools,
        "count": len(agui_adapter.tools)
    }


@app.get("/api/users")
async def list_users():
    """List available test users."""
    return {
        "users": [
            {
                "user_id": "user_001",
                "name": "John Doe",
                "balance": 5420.50
            },
            {
                "user_id": "user_002",
                "name": "Jane Smith",
                "balance": 12750.25
            }
        ]
    }


if __name__ == "__main__":
    import uvicorn
    
    print("=" * 60)
    print("  AG-UI Customer Support Server")
    print("  AGUI Protocol v1")
    print("=" * 60)
    print()
    print("Server starting on http://localhost:8000")
    print("API Documentation: http://localhost:8000/docs")
    print()
    print("Endpoints:")
    print("  - POST /api/chat     : Chat with agent (SSE streaming)")
    print("  - POST /api/reset    : Reset conversation")
    print("  - GET  /api/tools    : List available tools")
    print("  - GET  /api/users    : List available users")
    print()
    
    uvicorn.run(
        app,
        host="0.0.0.0",
        port=8000,
        log_level="info"
    )
