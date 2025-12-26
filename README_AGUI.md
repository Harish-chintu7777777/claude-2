# AG-UI Customer Support System

A complete customer support application with **Claude AI Agent**, **MCP Server**, and **AG-UI Protocol** integration.

## 🎯 Features

- ✅ **Real-time Event Streaming** via AG-UI Protocol
- ✅ **Streaming Text Responses** with typewriter effect
- ✅ **Tool Call Visualization** with live status updates
- ✅ **State Management** with real-time sync
- ✅ **Premium UI** with glassmorphism and animations
- ✅ **Multi-user Support** (switch between users)
- ✅ **8 Customer Support Tools** via MCP

## 🏗️ Architecture

```
Frontend (React + Vite)
          ↓ SSE
Backend (FastAPI + AGUI)
          ↓ MCP Protocol
MCP Server (FastMCP)
          ↓
MockDatabase (JSON)
```

## 🚀 Quick Start

### 1. Install Backend Dependencies

```bash
cd c:\Users\Usirikayala\Desktop\version3\customer_support
pip install -r requirements.txt
```

### 2. Start Backend Server

```bash
python ag_ui_server.py
```

Server will start on: http://localhost:8000

### 3. Start Frontend

```bash
cd frontend
npm run dev
```

Frontend will start on: http://localhost:5173

### 4. Open Browser

Navigate to: http://localhost:5173

## 📡 AG-UI Protocol

The system implements the full AG-UI event protocol:

### Event Types Implemented

| Event Type | Description | Frontend Behavior |
|------------|-------------|-------------------|
| `RUN_STARTED` | Agent run begins | Initialize session |
| `TEXT_MESSAGE_START` | New message starts | Create message bubble |
| `TEXT_MESSAGE_CONTENT` | Streaming text delta | Append to message (typewriter) |
| `TEXT_MESSAGE_END` | Message complete | Mark as complete |
| `TOOL_CALL_START` | Tool execution starts | Show tool card (pending) |
| `TOOL_CALL_RESULT` | Tool result returned | Update tool card (success/error) |
| `STATE_SNAPSHOT` | Full state sync | Update state viewer |
| `STATE_DELTA` | Incremental state update | Apply patch to state |
| `RUN_FINISHED` | Agent run complete | Hide loading |
| `RUN_ERROR` | Error occurred | Show error message |

## 🛠️ Available Tools

1. **change_password** - Change user password
2. **get_account_balance** - Get current balance
3. **update_address** - Update user address
4. **get_recent_transactions** - View transaction history
5. **deactivate_card** - Deactivate card for security
6. **report_issue** - Create support ticket
7. **get_account_details** - Get full account info
8. **switch_user** - Switch between users

## 💬 Example Queries

Try asking:
- "What's my account balance?"
- "Show my recent transactions"
- "Change my password to newSecure123"
- "Update my address to 456 Oak St, Portland, OR"
- "Deactivate my card"
- "Report an issue: Card not working"
- "Switch to user_002"

## 🎨 UI Components

### ChatInterface
- Main chat container
- Message input with keyboard shortcuts
- User selector dropdown
- Reset conversation button

### MessageList
- Displays conversation history
- Auto-scroll to latest message
- Typing indicators
- Avatar icons

### ToolCallCard
- Visual representation of tool execution
- Status indicators (pending/success/error)
- Formatted result display
- Animated transitions

### StateViewer
- Real-time agent state display
- Balance, user ID, card status
- Color-coded values
- Live sync indicator

## 🔧 Configuration

### Backend (`ag_ui_server.py`)
- Port: 8000
- CORS: Configured for localhost:5173
- SSL: Disabled (development)

### Frontend (`src/services/api.js`)
- API Base URL: http://localhost:8000
- Event streaming via `fetch` with ReadableStream
- Auto-reconnect: Not implemented (future)

## 📊 State Management

The system maintains these state properties:

```javascript
{
  user_id: "user_001",
  balance: 5420.50,
  card_status: "active",
  // ... other dynamic properties
}
```

State updates happen via:
- **STATE_SNAPSHOT**: Full state replacement
- **STATE_DELTA**: JSON Patch incremental updates

## 🔐 Security Notes

### Development
- ✅ CORS enabled for localhost
- ✅ No authentication (test users only)
- ✅ Mock database (no sensitive data)

### Production TODO
- ❌ Add JWT authentication
- ❌ Implement rate limiting
- ❌ Use HTTPS
- ❌ Migrate to real database
- ❌ Add input validation/sanitization

## 🧪 Testing

### Test Backend
```bash
# Health check
curl http://localhost:8000/api/health

# List tools
curl http://localhost:8000/api/tools

# Test chat (requires SSE client)
curl -X POST http://localhost:8000/api/chat \
  -H "Content-Type: application/json" \
  -d '{message":"What is my balance?","user_id":"user_001"}'
```

### Test Frontend
1. Open browser console
2. Send a message
3. Watch AG-UI events stream in Network tab (EventStream)

## 📁 Project Structure

```
customer_support/
├── ag_ui_server.py          # FastAPI + AGUI server
├── agui_adapter.py          # Claude → AGUI adapter
├── run_fastmcp.py           # Original CLI agent
├── mcp_server_fastmcp.py    # MCP FastMCP server
├── agent/                   # Agent logic
├── mcp_server/              # MCP tools & data
├── frontend/               # React app
│   ├── src/
│   │   ├── components/     # UI components
│   │   ├── hooks/          # Custom hooks
│   │   ├── services/       # API client
│   │   └── App.jsx         # Main app
│   └── package.json
└── requirements.txt        # Python deps
```

## 🐛 Troubleshooting

### Backend won't start
- Check if port 8000 is free
- Verify ANTHROPIC_API_KEY in `.env`
- Ensure venv is activated
- Run: `pip install -r requirements.txt`

### Frontend won't connect
- Check backend is running (http://localhost:8000/api/health)
- Verify CORS settings in `ag_ui_server.py`
- Check browser console for errors
- Try hard refresh (Ctrl+Shift+R)

### Events not streaming
- Check Network tab → EventStream
- Verify SSE connection is established
- Check backend logs for errors
- Try a simple query like "hello"

### Tool calls failing
- Check MCP server is connected
- Verify user_id is valid (user_001 or user_002)
- Check backend logs for tool execution errors
- Ensure database.json exists

## 🔄 Update Dependencies

```bash
# Backend
pip install --upgrade ag-ui-protocol anthropic mcp

# Frontend
cd frontend
npm update
```

## 📚 Resources

- [AG-UI Documentation](https://docs.ag-ui.com)
- [Claude SDK](https://docs.anthropic.com)
- [MCP Protocol](https://modelcontextprotocol.io)
- [FastAPI](https://fastapi.tiangolo.com)
- [React](https://react.dev)

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test locally
5. Submit a pull request

## 📄 License

This is a demonstration project for educational purposes.

---

**Built with ❤️ using Claude AI, MCP, and AG-UI Protocol**

Last Updated: 2025-12-26
