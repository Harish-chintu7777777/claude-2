# AG-UI Integration Implementation Plan

## 🎯 Objective
Build a complete frontend application integrated with the existing Claude + MCP backend using the AG-UI Protocol for event-driven agent-user interaction.

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    React Frontend                            │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  - Chat Interface (Rich UI)                            │ │
│  │  - Real-time Event Handling                            │ │
│  │  - Tool Call Visualization                             │ │
│  │  - State Display                                       │ │
│  └────────────────────────────────────────────────────────┘ │
└────────────────────┬────────────────────────────────────────┘
                     │ SSE/HTTP (AG-UI Events)
┌────────────────────▼────────────────────────────────────────┐
│              FastAPI Backend (AGUI Layer)                    │
│  ┌────────────────────────────────────────────────────────┐ │
│  │  ag_ui_server.py - AGUI Event Emitter                  │ │
│  │  - RunStartedEvent                                     │ │
│  │  - TextMessageContentEvent (streaming)                 │ │
│  │  - ToolCallStartEvent / ToolCallResultEvent            │ │
│  │  - StateSnapshotEvent / StateDeltaEvent                │ │
│  │  - RunFinishedEvent                                    │ │
│  └────────────────────────────────────────────────────────┘ │
└────────────────────┬────────────────────────────────────────┘
                     │ Python Integration
┌────────────────────▼────────────────────────────────────────┐
│         Existing: FastMCPAgent + MCP Server                  │
│  - Claude API Integration                                    │
│  - 8 Customer Support Tools                                  │
│  - MockDatabase with Persistence                             │
└──────────────────────────────────────────────────────────────┘
```

## 📦 Technology Stack

### Backend
- **FastAPI**: HTTP server for AGUI endpoints
- **ag-ui-protocol**: Python SDK for event generation
- **SSE (Server-Sent Events)**: For streaming events to frontend
- **Existing**: Claude SDK, MCP FastMCP server

### Frontend
- **React + Vite**: Modern React setup
- **AGUI Client**: Event consumption
- **TailwindCSS**: Styling (premium design)
- **Framer Motion**: Animations
- **Axios**: HTTP client

## 🔄 AGUI Event Flow

### 1. User Sends Message
```
Frontend → POST /api/chat
  {
    "message": "What's my balance?",
    "user_id": "user_001",
    "thread_id": "thread_123"
  }
```

### 2. Backend Emits Events (SSE Stream)
```
Event: RUN_STARTED
  { type: "RUN_STARTED", run_id: "...", thread_id: "..." }

Event: TEXT_MESSAGE_START
  { type: "TEXT_MESSAGE_START", message_id: "msg_1", role: "assistant" }

Event: TEXT_MESSAGE_CONTENT (streaming)
  { type: "TEXT_MESSAGE_CONTENT", message_id: "msg_1", delta: "Your" }
  { type: "TEXT_MESSAGE_CONTENT", message_id: "msg_1", delta: " current" }
  { type: "TEXT_MESSAGE_CONTENT", message_id: "msg_1", delta: " balance" }

Event: TOOL_CALL_START
  { type: "TOOL_CALL_START", tool_call_id: "tc_1", tool_call_name: "get_account_balance" }

Event: TOOL_CALL_RESULT
  { type: "TOOL_CALL_RESULT", tool_call_id: "tc_1", content: "{\"balance\": 5420.50}" }

Event: STATE_SNAPSHOT
  { type: "STATE_SNAPSHOT", snapshot: { balance: 5420.50, user_id: "user_001" } }

Event: TEXT_MESSAGE_END
  { type: "TEXT_MESSAGE_END", message_id: "msg_1" }

Event: RUN_FINISHED
  { type: "RUN_FINISHED", run_id: "..." }
```

### 3. Frontend Updates UI
- Display streaming text with typewriter effect
- Show tool call progress indicators
- Update state visualization
- Smooth animations

## 📂 Project Structure

```
customer_support/
├── backend/
│   ├── ag_ui_server.py          # ⭐ NEW: AGUI FastAPI server
│   ├── agui_adapter.py          # ⭐ NEW: Adapter for FastMCPAgent → Events
│   ├── run_fastmcp.py           # Existing agent code
│   ├── mcp_server_fastmcp.py    # Existing MCP server
│   └── requirements.txt         # Updated with ag-ui-protocol
│
├── frontend/                     # ⭐ NEW: React application
│   ├── src/
│   │   ├── App.jsx              # Main app
│   │   ├── components/
│   │   │   ├── ChatInterface.jsx
│   │   │   ├── MessageList.jsx
│   │   │   ├── ToolCallCard.jsx
│   │   │   ├── StateViewer.jsx
│   │   │   └── UserSelector.jsx
│   │   ├── hooks/
│   │   │   └── useAGUIEvents.js # AGUI event handler
│   │   ├── services/
│   │   │   └── api.js           # API client
│   │   └── styles/
│   │       └── globals.css
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
│
└── README_AGUI.md               # ⭐ NEW: AGUI integration docs
```

## 🔨 Implementation Steps

### Phase 1: Backend AGUI Layer (30 min)
1. ✅ Install ag-ui-protocol: `pip install ag-ui-protocol`
2. ✅ Create `ag_ui_server.py` with FastAPI + SSE
3. ✅ Create `agui_adapter.py` to convert Claude responses → AGUI events
4. ✅ Implement `/api/chat` endpoint that streams events
5. ✅ Test with curl/Postman

### Phase 2: Frontend Setup (20 min)
1. ✅ Initialize Vite React app in `frontend/`
2. ✅ Install dependencies (tailwindcss, axios, framer-motion)
3. ✅ Setup project structure

### Phase 3: AGUI Event Handling (30 min)
1. ✅ Create `useAGUIEvents` hook for SSE consumption
2. ✅ Implement event handlers for each event type
3. ✅ Build state management (messages, tool calls, agent state)

### Phase 4: UI Components (40 min)
1. ✅ ChatInterface: Main container
2. ✅ MessageList: Display messages with streaming
3. ✅ ToolCallCard: Show tool execution with animations
4. ✅ StateViewer: Display agent state (balance, user info)
5. ✅ UserSelector: Switch between users

### Phase 5: Integration & Polish (20 min)
1. ✅ Connect frontend to backend
2. ✅ Test full flow
3. ✅ Add error handling
4. ✅ Polish animations and transitions

## 🎨 UI/UX Features

### Rich, Premium Design
- **Glassmorphism**: Frosted glass effect for cards
- **Gradients**: Purple-blue vibrant gradients
- **Animations**: Smooth transitions with Framer Motion
- **Dark Mode**: Modern dark theme
- **Typography**: Inter font family

### Interactive Elements
- **Streaming Text**: Typewriter effect for assistant messages
- **Tool Call Cards**: Expandable cards showing tool execution
  - Pending: Pulsing animation
  - Success: Green checkmark animation
  - Error: Red error state
- **State Sync**: Real-time state updates with diff highlighting
- **User Switcher**: Dropdown to switch between user_001, user_002

### Real-time Feedback
- **Typing Indicators**: Show when agent is thinking
- **Progress Bars**: For long-running operations
- **Toast Notifications**: For important events
- **Sound Effects**: Optional audio feedback

## 🔐 Security Considerations

- **CORS**: Configure for production
- **Rate Limiting**: Prevent abuse
- **Input Validation**: Sanitize user inputs
- **API Keys**: Never expose in frontend
- **Session Management**: Use secure tokens

## 📊 Event Types Implemented

| Event Type | Purpose | Frontend Behavior |
|------------|---------|-------------------|
| RUN_STARTED | Agent run begins | Show "Agent is thinking..." |
| TEXT_MESSAGE_START | New message | Create message bubble |
| TEXT_MESSAGE_CONTENT | Streaming text | Append delta to message |
| TEXT_MESSAGE_END | Message complete | Mark message as done |
| TOOL_CALL_START | Tool execution begins | Show tool card (pending) |
| TOOL_CALL_RESULT | Tool result returned | Update tool card (success) |
| STATE_SNAPSHOT | Full state sync | Update state viewer |
| STATE_DELTA | Incremental state update | Apply JSON patch |
| RUN_FINISHED | Agent run complete | Hide loading indicator |
| RUN_ERROR | Error occurred | Show error toast |

## 🧪 Testing Strategy

1. **Unit Tests**: Test event handlers
2. **Integration Tests**: Test API endpoints
3. **E2E Tests**: Test full user flow
4. **Manual Testing**: Test UX and animations

## 🚀 Deployment

### Development
```bash
# Backend
cd backend
python ag_ui_server.py

# Frontend
cd frontend
npm run dev
```

### Production
- Backend: Deploy to Railway/Render/AWS
- Frontend: Deploy to Vercel/Netlify
- Database: Migrate to PostgreSQL

## 📝 Success Metrics

- ✅ Real-time streaming works smoothly
- ✅ Tool calls are visualized clearly
- ✅ State updates are instant
- ✅ UI is responsive and beautiful
- ✅ No lag in event processing
- ✅ Error handling is robust

---

**Implementation Start Time**: 2025-12-26 09:53 IST
**Estimated Completion**: 2.5 hours
