// src/components/MessageList.jsx
/**
 * MessageList - Displays conversation messages with streaming support
 */

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { User, Bot, Loader2 } from 'lucide-react';

export const MessageList = ({ messages, isStreaming }) => {
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const formatTime = (timestamp) => {
        return new Date(timestamp).toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    return (
        <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-6 space-y-4">
            <AnimatePresence mode="popLayout">
                {messages.map((message, index) => (
                    <motion.div
                        key={message.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.2, delay: index * 0.05 }}
                        className={`flex items-start gap-3 ${message.role === 'user' ? 'flex-row-reverse' : 'flex-row'
                            }`}
                    >
                        {/* Avatar */}
                        <div className={`flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${message.role === 'user'
                            ? 'bg-gradient-to-br from-purple-600 to-purple-700'
                            : 'bg-white/5 backdrop-blur-xl border border-white/10'
                            }`}>
                            {message.role === 'user' ? (
                                <User className="w-5 h-5" />
                            ) : (
                                <Bot className="w-5 h-5" />
                            )}
                        </div>

                        {/* Message Bubble */}
                        <div className={`flex flex-col max-w-[70%] ${message.role === 'user' ? 'items-end' : 'items-start'
                            }`}>
                            <div className={`message-bubble ${message.role === 'user' ? 'message-user' : 'message-assistant'
                                }`}>
                                <div className="whitespace-pre-wrap break-words">
                                    {message.content}
                                    {message.isStreaming && (
                                        <span className="inline-block ml-1 w-2 h-4 bg-current animate-pulse" />
                                    )}
                                </div>
                            </div>

                            <div className="text-xs text-gray-500 mt-1 px-2">
                                {formatTime(message.timestamp)}
                            </div>
                        </div>
                    </motion.div>
                ))}
            </AnimatePresence>

            {/* Typing Indicator */}
            {isStreaming && messages.length > 0 && !messages[messages.length - 1]?.isStreaming && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="flex items-center gap-3"
                >
                    <div className="w-10 h-10 rounded-full glass flex items-center justify-center">
                        <Bot className="w-5 h-5" />
                    </div>
                    <div className="message-bubble message-assistant">
                        <div className="flex gap-1">
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                            <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                        </div>
                    </div>
                </motion.div>
            )}

            <div ref={messagesEndRef} />
        </div>
    );
};

export default MessageList;
