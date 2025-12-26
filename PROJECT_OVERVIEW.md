# 🤖 Customer Support System - Complete Project Overview

## 📋 Executive Summary

This is a **backend-only** customer support system that integrates:
- **Claude AI Agent** (Anthropic's Claude LLM)
- **MCP Server** (Model Context Protocol - tool provider)
- **Persistent Mock Database** (JSON-based storage)

**Architecture Type**: Claude Agent + MCP Server (No Web Frontend)

---

## 🏗️ Architecture

### High-Level Flow
```
┌─────────────────────────────────────────────────────────┐
│                   User (Terminal)                       │
└────────────────────┬────────────────────────────────────┘
                     │ Text Input/Output
┌────────────────────▼────────────────────────────────────┐
│          FastMCPAgent (run_fastmcp.py)                  │
│  - Manages conversation history                         │
│  - Handles user interaction loop                        │
│  - Auto-injects user_id into tool calls                 │
└─────┬──────────────────────────────────────────┬────────┘
      │                                          │
      │ API Call                                 │ MCP Protocol
      │ (HTTP/JSON)                             │ (stdio)
      │                                          │
┌─────▼──────────────────┐          ┌───────────▼─────────┐
│   Claude API           │          │  FastMCP Server     │
│  (Anthropic Service)   │          │  (mcp_server_       │
│                        │          │   fastmcp.py)       │
│  - Processes messages  │          │                     │
│  - Decides tool usage  │          │  8 Tools:           │
│  - Generates responses │          │  1. change_password │
└────────────────────────┘          │  2. get_balance     │
                                    │  3. update_address  │
                                    │  4. get_transactions│
                                    │  5. deactivate_card │
                                    │  6. report_issue    │
                                    │  7. get_account_    │
                                    │     details         │
                                    │  8. switch_user     │
                                    └──────────┬──────────┘
                                               │
                                    ┌──────────▼──────────┐
                                    │  MockDatabase       │
                                    │  (mock_data.py)     │
                                    │                     │
                                    │  ⬇️ Persists to      │
                                    │  database.json      │
                                    └─────────────────────┘
```

---

## 📁 Project Structure

```
customer_support/
├── agent/                          # Claude agent implementation
│   ├── __init__.py
│   ├── claude_agent.py            # Core agent logic (CustomerSupportAgent, AgentSession)
│   └── config.py                  # Configuration & system prompt
│
├── mcp_server/                    # MCP server & data layer
│   ├── __init__.py
│   ├── mock_data.py              # MockDatabase class + persistence
│   └── tools.py                  # Tool definitions (legacy, not used with FastMCP)
│
├── tests/
│   ├── __init__.py
│   └── test_system.py            # Comprehensive test suite
│
├── mcp_server_fastmcp.py         # ⭐ FastMCP server (8 tool decorators)
├── run_fastmcp.py                # ⭐ Main entry point
├── database.json                 # 🗄️ Persistent storage (gitignored)
├── .env                          # 🔐 API keys (gitignored)
├── .env.example                  # Template for .env
├── requirements.txt              # Python dependencies
├── .gitignore
└── README.md                     # User documentation
```

---

## 🔑 Core Components

### 1. **FastMCPAgent** (`run_fastmcp.py`)

**Purpose**: Main orchestrator and user interaction layer

**Key Responsibilities**:
- Connects to FastMCP server via stdio
- Manages conversation history
- Calls Claude API with tool definitions
- Executes tool use loop (Claude → Tool → Claude)
- Auto-injects `user_id` into tool calls (except `switch_user`)
- Handles user commands: `reset`, `exit`, `user <id>`

**Flow**:
```python
async def main():
    agent = FastMCPAgent(user_id="user_001")
    await agent.connect()              # Connect to MCP server
    
    while True:
        user_input = input("You: ")
        response = await agent.chat(user_input)  # Claude API + Tool execution
        print(f"Assistant: {response}")
```

---

### 2. **FastMCP Server** (`mcp_server_fastmcp.py`)

**Purpose**: Tool provider via Model Context Protocol

**8 Tools**:

| Tool Name | Description | Persistent? |
|-----------|-------------|-------------|
| `change_password` | Change user password | ✅ Yes |
| `get_account_balance` | Get current balance | ❌ Read-only |
| `update_address` | Update user address | ✅ Yes |
| `get_recent_transactions` | Get transaction history | ❌ Read-only |
| `deactivate_card` | Deactivate card | ✅ Yes |
| `report_issue` | Create support ticket | ✅ Yes |
| `get_account_details` | Get account info | ❌ Read-only |
| `switch_user` | Switch to different user | ❌ Session only |

**Implementation**:
```python
from mcp.server.fastmcp import FastMCP

mcp = FastMCP("Customer Support MCP Server")

@mcp.tool()
def change_password(user_id: str, new_password: str) -> dict:
    """Change a user's password. This change is permanent."""
    success = db.change_password(user_id, new_password)
    return {
        "success": success,
        "message": "Password changed successfully" if success else "User not found"
    }
```

---

### 3. **MockDatabase** (`mcp_server/mock_data.py`)

**Purpose**: Persistent in-memory database with JSON file backup

**Features**:
- ✅ All changes automatically saved to `database.json`
- ✅ Loads data on startup (or initializes with defaults)
- ✅ Logs all operations to stderr (to avoid stdio interference)

**Default Users**:
- `user_001` - John Doe ($5,420.50)
- `user_002` - Jane Smith ($12,750.25)

**Data Structure**:
```json
{
  "users": {
    "user_001": {
      "user_id": "user_001",
      "name": "John Doe",
      "email": "john.doe@example.com",
      "password": "hashed_password_123",
      "address": "123 Main St, Springfield, IL 62701",
      "account_balance": 5420.50,
      "card_status": "active",
      "card_number": "**** **** **** 1234",
      "phone": "+1-555-0123"
    }
  },
  "transactions": { ... },
  "issues": [ ... ]
}
```

---

### 4. **CustomerSupportAgent** (`agent/claude_agent.py`)

**Purpose**: Core agent logic using Claude SDK

**Key Methods**:
- `process_message()` - Main message processing loop
- `_call_claude()` - Makes API calls to Claude
- `_has_tool_use()` - Checks if response contains tool calls
- `_extract_text_response()` - Extracts final text from response

**Tool Execution Loop**:
```
User Message
    ↓
Claude API Call
    ↓
Response has tool_use? ──No──→ Return text response
    ↓ Yes
Execute tool(s) via MCP
    ↓
Add tool results to history
    ↓
(Loop back to Claude API Call)
```

---

### 5. **Config** (`agent/config.py`)

**Purpose**: Centralized configuration

**Environment Variables** (from `.env`):
```env
ANTHROPIC_API_KEY=sk-ant-api03-...
MODEL_NAME=claude-sonnet-4-20250514
MAX_TOKENS=4096
TEMPERATURE=0.7
LOG_LEVEL=INFO
DEFAULT_USER_ID=user_001
```

**System Prompt Highlights**:
- "You are a helpful customer support assistant"
- "User is already authenticated, don't ask for user_id"
- "Confirm sensitive actions before executing"
- "Remind users that changes are permanent"

---

## 🔄 Request Flow Example

### Example: "Change my password to newPass123"

```
1. User Input (Terminal)
   └─> "Change my password to newPass123"

2. FastMCPAgent.chat()
   └─> Adds message to conversation_history
   └─> Calls Claude API with available tools

3. Claude API Response
   └─> Returns: tool_use block with:
       {
         "name": "change_password",
         "input": {
           "user_id": "user_001",  # Auto-injected by agent
           "new_password": "newPass123"
         }
       }

4. FastMCPAgent.call_tool()
   └─> Calls MCP server via stdio
   
5. FastMCP Server
   └─> Executes @mcp.tool() decorated function
   └─> db.change_password("user_001", "newPass123")
   
6. MockDatabase
   └─> Updates users["user_001"]["password"]
   └─> Saves to database.json
   └─> Returns {"success": true, "message": "Password changed successfully"}

7. FastMCPAgent
   └─> Adds tool result to conversation_history
   └─> Calls Claude API again with tool result

8. Claude API (2nd call)
   └─> Returns: TextBlock with:
       "Your password has been changed successfully and is now stored securely."

9. Output to User
   └─> "Assistant: Your password has been changed successfully..."
```

---

## 🛠️ Dependencies

```
anthropic>=0.40.0        # Claude SDK
python-dotenv>=1.0.0     # Environment variables
mcp>=1.0.0               # Model Context Protocol
pydantic>=2.0.0          # Data validation (for tool schemas)
uvicorn>=0.30.0          # ASGI server (for FastMCP)
fastapi>=0.110.0         # Web framework (for FastMCP)
```

---

## 🚀 How to Run

### 1. Setup
```bash
python -m venv .venv
.venv\Scripts\activate   # Windows
source .venv/bin/activate  # Linux/Mac

pip install -r requirements.txt

# Create .env from template
cp .env.example .env
# Edit .env and add your ANTHROPIC_API_KEY
```

### 2. Run Tests
```bash
python tests/test_system.py
```

### 3. Run Interactive Agent
```bash
python run_fastmcp.py
```

### Example Session
```
You: What's my balance?
Assistant: Your current account balance is $5,420.50.

You: Change my password to secure123
Assistant: Your password has been changed successfully and is now stored securely.

You: switch to user_002
Assistant: Successfully switched to Jane Smith (user_002).

You: What's my balance?
Assistant: Your current account balance is $12,750.25.

You: reset
✓ Conversation reset

You: exit
Goodbye!
```

---

## 🔐 Security Notes

### What's Gitignored
- ✅ `.env` (contains API key)
- ✅ `database.json` (persistent data)
- ✅ `.venv/` (virtual environment)
- ✅ `__pycache__/` (Python cache)

### Production Recommendations
1. **Replace MockDatabase** with PostgreSQL/MySQL
2. **Hash passwords** (currently mock hashed)
3. **Add authentication** (JWT tokens)
4. **Add rate limiting**
5. **Use HTTPS** for any API endpoints
6. **Implement audit logging**
7. **Encrypt sensitive data** at rest

---

## 📊 Key Design Decisions

### Why FastMCP?
**Answer**: Simpler than raw MCP SDK. Decorators (`@mcp.tool()`) auto-generate tool schemas.

**Alternative**: Could use `mcp_server/tools.py` with manual schema definitions (legacy code still present).

### Why stdio Communication?
**Answer**: MCP protocol is designed for stdio. FastMCPAgent spawns the server as a subprocess and communicates via stdin/stdout.

**Flow**:
```
FastMCPAgent → subprocess.Popen(["python", "mcp_server_fastmcp.py"])
              → stdio_client(StdioServerParameters)
              → session.call_tool()
```

### Why Persistent Database?
**Answer**: Originally was in-memory only, but added JSON persistence so changes survive restarts.

**Trade-off**: Not production-ready (no transactions, no concurrency control), but good for development/demo.

### Why Tool Use Loop?
**Answer**: Claude may call multiple tools in sequence. The loop ensures:
1. Claude decides to use tools
2. Tools execute
3. Results go back to Claude
4. Claude formulates final response

**Example**:
```
User: "Update my address and deactivate my card"
    → Claude calls: update_address + deactivate_card
    → Both tools execute
    → Claude summarizes: "Address updated and card deactivated"
```

---

## 🧪 Testing

### Test Coverage
- ✅ Mock database CRUD operations
- ✅ All 7 MCP tools (8th is switch_user)
- ✅ Invalid user handling
- ✅ Configuration validation

**Run Tests**:
```bash
python tests/test_system.py

# Expected output:
# ✓ Get user: John Doe
# ✓ Password changed successfully
# ✓ Account balance: $5420.50
# ...
# 🎉 ALL TESTS PASSED! System is ready to use.
```

---

## 🔮 Future Enhancements

### Potential Additions
1. **Web Frontend** - React app for chat interface
2. **WebSocket Support** - Real-time communication
3. **Multi-session Support** - Multiple users simultaneously
4. **Real Database** - PostgreSQL with SQLAlchemy
5. **Authentication** - OAuth2/JWT
6. **Monitoring** - Prometheus metrics, Grafana dashboards
7. **Caching** - Redis for session management
8. **Webhooks** - Notify external systems of events

---

## 📝 Important Files Summary

| File | Purpose | Critical? |
|------|---------|-----------|
| `run_fastmcp.py` | Main entry point | ⭐⭐⭐ |
| `mcp_server_fastmcp.py` | Tool provider | ⭐⭐⭐ |
| `agent/claude_agent.py` | Agent logic | ⭐⭐ |
| `agent/config.py` | Configuration | ⭐⭐ |
| `mcp_server/mock_data.py` | Database | ⭐⭐ |
| `.env` | API keys | ⭐⭐⭐ |
| `database.json` | Persistent data | ⭐ |
| `mcp_server/tools.py` | Legacy tools | ❌ (not used with FastMCP) |

---

## 🎯 Summary

This is a **pure Python backend** project demonstrating:
- ✅ Claude agent orchestration
- ✅ MCP tool integration
- ✅ Persistent storage
- ✅ Tool-based capabilities
- ✅ Conversation management

**No web frontend, no HTTP API, just terminal-based interaction.**

**Perfect for**: Learning Claude SDK, MCP protocol, or building CLI-based AI assistants.

---

## 📞 Common Commands

```bash
# Run the agent
python run_fastmcp.py

# Run tests
python tests/test_system.py

# Reset database (delete database.json and restart)
rm database.json
python run_fastmcp.py  # Will recreate with defaults

# Check environment
python -c "from agent.config import Config; Config.validate(); print('✓ Config OK')"
```

---

**Last Updated**: 2025-12-26

**Project Type**: Claude Agent + MCP Server (Backend Only)

**Status**: ✅ Fully Functional
