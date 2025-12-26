// src/App.jsx
/**
 * Main Application Component
 * AGUI-Integrated Customer Support Chat Interface with Routing
 */

import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ChatInterface from './components/ChatInterface';
import EventLogsPage from './components/EventLogsPage';
import './index.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ChatInterface />} />
        <Route path="/events" element={<EventLogsPage />} />
      </Routes>
    </Router>
  );
}

export default App;
