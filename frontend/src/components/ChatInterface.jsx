// src/components/ChatInterface.jsx
/**
 * ChatInterface - Main chat UI component with AGUI integration
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Send, RotateCcw, AlertCircle, Users, Terminal } from 'lucide-react';
import { useAGUIEvents } from '../hooks/useAGUIEvents';
import MessageList from './MessageList';
import ToolCallCard from './ToolCallCard';
import StateViewer from './StateViewer';

export const ChatInterface = () => {
    const [inputMessage, setInputMessage] = useState('');
    const [userId, setUserId] = useState('user_001');
    const [threadId] = useState(`thread_${Date.now()}`);

    const {
        messages,
        toolCalls,
        agentState,
        isStreaming,
        error,
        sendMessage,
        resetConversation,
        stopStreaming,
    } = useAGUIEvents();

    const handleSend = () => {
        if (!inputMessage.trim() || isStreaming) return;

        sendMessage(inputMessage, userId, threadId);
        setInputMessage('');
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const handleReset = () => {
        if (confirm('Reset the conversation?')) {
            resetConversation(threadId);
        }
    };

    const handleUserSwitch = (newUserId) => {
        setUserId(newUserId);
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-black p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                >
                    <div className="card">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gradient mb-2">
                                    Customer Support Assistant
                                </h1>
                                <p className="text-gray-400 text-sm">
                                    Powered by Claude AI + MCP + AG-UI Protocol
                                </p>
                            </div>

                            <div className="flex items-center gap-3">
                                {/* User Selector */}
                                <div className="flex items-center gap-2 px-4 py-2 glass rounded-lg">
                                    <Users className="w-4 h-4 text-purple-400" />
                                    <select
                                        value={userId}
                                        onChange={(e) => handleUserSwitch(e.target.value)}
                                        className="bg-transparent text-sm font-semibold text-gray-200 outline-none cursor-pointer"
                                        disabled={isStreaming}
                                    >
                                        <option value="user_001">John Doe</option>
                                        <option value="user_002">Jane Smith</option>
                                    </select>
                                </div>

                                <button
                                    onClick={handleReset}
                                    disabled={isStreaming}
                                    className="btn-secondary flex items-center gap-2"
                                >
                                    <RotateCcw className="w-4 h-4" />
                                    Reset
                                </button>

                                <Link
                                    to="/events"
                                    className="btn-secondary flex items-center gap-2 text-gray-200 no-underline"
                                >
                                    <Terminal className="w-4 h-4" />
                                    Event Logs
                                </Link>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Main Content */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Chat Area */}
                    <div className="lg:col-span-2 flex flex-col h-[calc(100vh-200px)]">
                        <div className="card flex flex-col h-full">
                            {/* Error Alert */}
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg flex items-start gap-3"
                                >
                                    <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                                    <div>
                                        <div className="font-semibold text-red-400 mb-1">Error</div>
                                        <div className="text-sm text-gray-300">{error}</div>
                                    </div>
                                </motion.div>
                            )}

                            {/* Messages */}
                            <MessageList messages={messages} isStreaming={isStreaming} />

                            {/* Input Area */}
                            <div className="border-t border-white/10 pt-4 mt-4">
                                <div className="flex gap-3">
                                    <textarea
                                        value={inputMessage}
                                        onChange={(e) => setInputMessage(e.target.value)}
                                        onKeyPress={handleKeyPress}
                                        placeholder="Type your message... (Press Enter to send)"
                                        className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-gray-200 placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-purple-500/50 scrollbar-thin"
                                        rows="2"
                                        disabled={isStreaming}
                                    />
                                    <button
                                        onClick={handleSend}
                                        disabled={!inputMessage.trim() || isStreaming}
                                        className="btn-primary px-6 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                                    >
                                        <Send className="w-5 h-5" />
                                    </button>
                                </div>
                                <div className="mt-2 text-xs text-gray-500">
                                    {isStreaming ? (
                                        <span className="text-agui-400 flex items-center gap-2">
                                            <span className="w-2 h-2 bg-agui-400 rounded-full animate-pulse" />
                                            Agent is processing...
                                        </span>
                                    ) : (
                                        'Ask about your account, change password, update address, or report issues'
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        {/* State Viewer */}
                        <StateViewer state={agentState} />

                        {/* Tool Calls */}
                        {toolCalls.length > 0 && (
                            <motion.div
                                initial={{ opacity: 0, x: 20 }}
                                animate={{ opacity: 1, x: 0 }}
                                className="space-y-3"
                            >
                                <h3 className="text-lg font-semibold text-gray-200 flex items-center gap-2 px-2">
                                    <span className="w-2 h-2 bg-agui-400 rounded-full animate-pulse" />
                                    Tool Executions
                                </h3>
                                <div className="space-y-3">
                                    {toolCalls.slice().reverse().map((toolCall) => (
                                        <ToolCallCard key={toolCall.id} toolCall={toolCall} />
                                    ))}
                                </div>
                            </motion.div>
                        )}

                        {/* Quick Actions */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="card"
                        >
                            <h3 className="text-sm font-semibold text-gray-400 mb-3">
                                Quick Actions
                            </h3>
                            <div className="space-y-2">
                                {[
                                    "What's my account balance?",
                                    "Show my recent transactions",
                                    "Update my address",
                                    "Deactivate my card",
                                ].map((question, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => {
                                            setInputMessage(question);
                                            setTimeout(() => handleSend(), 100);
                                        }}
                                        disabled={isStreaming}
                                        className="w-full text-left px-3 py-2 bg-white/5 hover:bg-white/10 rounded-lg text-sm text-gray-300 transition-colors disabled:opacity-50"
                                    >
                                        {question}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ChatInterface;
