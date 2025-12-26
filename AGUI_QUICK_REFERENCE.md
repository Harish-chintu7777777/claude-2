# AG-UI Quick Reference Guide

## 🚀 Starting the System

### Option 1: Quick Start (Windows)
```bash
# Double-click this file:
start_agui_system.bat
```

### Option 2: Manual Start

**Terminal 1 - Backend:**
```bash
cd c:\Users\Usirikayala\Desktop\version3\customer_support
python ag_ui_server.py
```

**Terminal 2 - Frontend:**
```bash
cd c:\Users\Usirikayala\Desktop\version3\customer_support\frontend
npm run dev
```

**Browser:**
```
http://localhost:5173
```

---

## 📡 API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/` | GET | Health check |
| `/api/health` | GET | Detailed health status |
| `/api/chat` | POST | Chat with agent (SSE stream) |
| `/api/reset` | POST | Reset conversation |
| `/api/tools` | GET | List available tools |
| `/api/users` | GET | List test users |

---

## 🎯 AG-UI Event Types

### Lifecycle Events
```javascript
RUN_STARTED      // Agent run begins
RUN_FINISHED     // Agent run completes  
RUN_ERROR        // Error occurred
STEP_STARTED     // Step begins (optional)
STEP_FINISHED    // Step completes (optional)
```

### Message Events
```javascript
TEXT_MESSAGE_START    // New message starts
TEXT_MESSAGE_CONTENT  // Streaming text delta
TEXT_MESSAGE_END      // Message complete
```

### Tool Events
```javascript
TOOL_CALL_START   // Tool execution starts
TOOL_CALL_ARGS    // Tool arguments (optional)
TOOL_CALL_END     // Tool execution ends (optional)
TOOL_CALL_RESULT  // Tool result returned
```

### State Events
```javascript
STATE_SNAPSHOT    // Full state replacement
STATE_DELTA       // Incremental state update (JSON Patch)
MESSAGES_SNAPSHOT // Full messages history (optional)
ACTIVITY_SNAPSHOT // Activity message (optional)
ACTIVITY_DELTA    // Activity update (optional)
```

---

## 🛠️ Available Tools

```javascript
change_password(user_id, new_password)
get_account_balance(user_id)
update_address(user_id, new_address)
get_recent_transactions(user_id, limit=10)
deactivate_card(user_id)
report_issue(user_id, issue_description)
get_account_details(user_id)
switch_user(new_user_id)
```

---

## 👥 Test Users

```javascript
User 1:
  ID: user_001
  Name: John Doe
  Balance: $5,420.50
  
User 2:
  ID: user_002  
  Name: Jane Smith
  Balance: $12,750.25
```

---

## 💬 Example Queries

### Balance & Transactions
- "What's my account balance?"
- "Show my recent transactions"
- "How much money do I have?"

### Account Management
- "Change my password to newSecure123"
- "Update my address to 789 Elm St, Seattle, WA"
- "Get my account details"

### Security
- "Deactivate my card"
- "I lost my card, please deactivate it"

### Support
- "Report an issue: Card not working at ATM"
- "I need help with my account"

### User Switching
- "Switch to user_002"
- "Change user to user_001"

---

## 🎨 UI Components

### ChatInterface
- **Location:** `src/components/ChatInterface.jsx`
- **Purpose:** Main container with input/output
- **Features:** User selector, reset button, quick actions

### MessageList
- **Location:** `src/components/MessageList.jsx`
- **Purpose:** Display conversation
- **Features:** Streaming text, avatars, typing indicator

### ToolCallCard
- **Location:** `src/components/ToolCallCard.jsx`
- **Purpose:** Visualize tool execution
- **Features:** Status (pending/success/error), formatted results

### StateViewer
- **Location:** `src/components/StateViewer.jsx`
- **Purpose:** Display agent state
- **Features:** Balance, user info, live sync

---

## 🔧 Custom Hook

### useAGUIEvents

```javascript
import { useAGUIEvents } from './hooks/useAGUIEvents';

const {
  messages,        // Array of messages
  toolCalls,       // Array of tool calls
  agentState,      // Current agent state
  isStreaming,     // Boolean: is agent processing?
  error,           // Error message (if any)
  sendMessage,     // Function: send a message
  resetConversation, // Function: reset chat
  stopStreaming,   // Function: stop current stream
} = useAGUIEvents();
```

---

## 📊 Event Flow Example

### User: "What's my balance?"

```
1. Frontend → POST /api/chat {message, user_id, thread_id}

2. Backend emits events:
   ├─ RUN_STARTED
   ├─ STATE_SNAPSHOT {user_id: "user_001"}
   ├─ TOOL_CALL_START {name: "get_account_balance"}
   ├─ TOOL_CALL_RESULT {balance: 5420.50}
   ├─ STATE_SNAPSHOT {user_id, balance: 5420.50}
   ├─ TEXT_MESSAGE_START
   ├─ TEXT_MESSAGE_CONTENT {delta: "Your"}
   ├─ TEXT_MESSAGE_CONTENT {delta: " current"}
   ├─ TEXT_MESSAGE_CONTENT {delta: " balance"}
   ├─ TEXT_MESSAGE_CONTENT {delta: " is"}
   ├─ TEXT_MESSAGE_CONTENT {delta: " $5,420.50"}
   ├─ TEXT_MESSAGE_END
   └─ RUN_FINISHED

3. Frontend updates:
   ├─ Shows tool card (pending → success)
   ├─ Updates state viewer (balance: $5,420.50)
   └─ Streams assistant message word-by-word
```

---

## 🐛 Common Issues

### Backend won't start
```bash
# Check port 8000 is free
netstat -ano | findstr :8000

# Verify env
cat .env | grep ANTHROPIC_API_KEY

# Reinstall deps
pip install -r requirements.txt
```

### Frontend won't connect
```bash
# Check backend health
curl http://localhost:8000/api/health

# Check CORS in ag_ui_server.py
# allow_origins should include "http://localhost:5173"

# Hard refresh browser
Ctrl+Shift+R
```

### Events not streaming
```bash
# Check Network tab → EventStream
# Verify SSE connection established

# Check backend logs
# Look for "event_generator" errors

# Try simple query
"hello"
```

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `ag_ui_server.py` | FastAPI + SSE server |
| `agui_adapter.py` | Claude → AGUI events |
| `src/hooks/useAGUIEvents.js` | Event handler hook |
| `src/services/api.js` | API client |
| `src/components/ChatInterface.jsx` | Main UI |
| `.env` | API keys (gitignored) |
| `database.json` | Mock data (gitignored) |

---

## 🔐 Environment Variables

```bash
ANTHROPIC_API_KEY=sk-ant-...     # Required
MODEL_NAME=claude-sonnet-4-20250514  # Optional
MAX_TOKENS=4096                  # Optional
LOG_LEVEL=INFO                   # Optional
DEFAULT_USER_ID=user_001         # Optional
```

---

## 📚 Documentation

- **Implementation Plan:** `AGUI_IMPLEMENTATION_PLAN.md`
- **Full README:** `README_AGUI.md`
- **Summary:** `AGUI_SUMMARY.md`
- **This Guide:** `AGUI_QUICK_REFERENCE.md`
- **Project Overview:** `PROJECT_OVERVIEW.md`

---

## 🎓 Learn More

- [AG-UI Docs](https://docs.ag-ui.com)
- [AG-UI Python SDK](https://docs.ag-ui.com/sdk/python/core/overview)
- [AG-UI Events](https://docs.ag-ui.com/sdk/python/core/events)
- [Claude SDK](https://docs.anthropic.com)
- [MCP Protocol](https://modelcontextprotocol.io)

---

**Quick Tips:**
- Use quick action buttons for common queries
- Switch users to see different data
- Watch the state viewer update in real-time
- Tool execution cards show what's happening behind the scenes
- Messages stream word-by-word for better UX

---

*Last Updated: 2025-12-26*
