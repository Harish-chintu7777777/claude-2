// src/hooks/useAGUIEvents.js
/**
 * Custom Hook - useAGUIEvents
 * Manages AGUI event stream and state
 */

import { useState, useCallback, useRef } from 'react';
import AGUIAPIService from '../services/api';
import eventLogger from '../utils/EventLogger';

export const useAGUIEvents = () => {
    const [messages, setMessages] = useState([]);
    const [toolCalls, setToolCalls] = useState([]);
    const [agentState, setAgentState] = useState({});
    const [isStreaming, setIsStreaming] = useState(false);
    const [error, setError] = useState(null);

    const streamRef = useRef(null);
    const currentMessageRef = useRef(null);

    /**
     * Send a message and handle event stream
     */
    const sendMessage = useCallback((message, userId, threadId) => {
        setIsStreaming(true);
        setError(null);

        // Add user message immediately
        const userMessage = {
            id: `msg_${Date.now()}`,
            role: 'user',
            content: message,
            timestamp: Date.now(),
        };

        setMessages(prev => [...prev, userMessage]);

        // Handle events
        const handleEvent = (event) => {
            const { type } = event;

            // Log all events
            eventLogger.log(event);

            switch (type) {
                case 'RUN_STARTED':
                    console.log('[AGUI] Run started:', event.run_id);
                    break;

                case 'TEXT_MESSAGE_START':
                    // Initialize new assistant message
                    currentMessageRef.current = {
                        id: event.message_id,
                        role: 'assistant',
                        content: '',
                        timestamp: event.timestamp || Date.now(),
                        isStreaming: true,
                    };
                    setMessages(prev => [...prev, currentMessageRef.current]);
                    break;

                case 'TEXT_MESSAGE_CONTENT':
                    // Append delta to current message
                    if (currentMessageRef.current && currentMessageRef.current.id === event.message_id) {
                        currentMessageRef.current.content += event.delta;
                        setMessages(prev => {
                            const newMessages = [...prev];
                            const idx = newMessages.findIndex(m => m.id === event.message_id);
                            if (idx !== -1) {
                                newMessages[idx] = { ...currentMessageRef.current };
                            }
                            return newMessages;
                        });
                    }
                    break;

                case 'TEXT_MESSAGE_END':
                    // Mark message as complete
                    setMessages(prev => {
                        const newMessages = [...prev];
                        const idx = newMessages.findIndex(m => m.id === event.message_id);
                        if (idx !== -1) {
                            newMessages[idx] = { ...newMessages[idx], isStreaming: false };
                        }
                        return newMessages;
                    });
                    currentMessageRef.current = null;
                    break;

                case 'TOOL_CALL_START':
                    // Add new tool call
                    const newToolCall = {
                        id: event.tool_call_id,
                        name: event.tool_call_name,
                        status: 'pending',
                        timestamp: event.timestamp || Date.now(),
                    };
                    setToolCalls(prev => [...prev, newToolCall]);
                    break;

                case 'TOOL_CALL_RESULT':
                    // Update tool call with result
                    setToolCalls(prev => {
                        const newToolCalls = [...prev];
                        const idx = newToolCalls.findIndex(tc => tc.id === event.tool_call_id);
                        if (idx !== -1) {
                            try {
                                const result = JSON.parse(event.content);
                                newToolCalls[idx] = {
                                    ...newToolCalls[idx],
                                    status: result.success ? 'success' : 'error',
                                    result: result,
                                    timestamp: event.timestamp || Date.now(),
                                };
                            } catch (e) {
                                newToolCalls[idx] = {
                                    ...newToolCalls[idx],
                                    status: 'error',
                                    result: { message: 'Failed to parse result' },
                                };
                            }
                        }
                        return newToolCalls;
                    });
                    break;

                case 'STATE_SNAPSHOT':
                    // Update full state
                    setAgentState(event.snapshot || {});
                    break;

                case 'STATE_DELTA':
                    // Apply JSON patch (simplified - just merge for now)
                    setAgentState(prev => ({
                        ...prev,
                        ...event.delta
                    }));
                    break;

                case 'RUN_FINISHED':
                    console.log('[AGUI] Run finished:', event.run_id);
                    setIsStreaming(false);
                    break;

                case 'RUN_ERROR':
                    console.error('[AGUI] Run error:', event.message);
                    setError(event.message);
                    setIsStreaming(false);
                    break;

                default:
                    console.log('[AGUI] Unknown event type:', type);
            }
        };

        const handleError = (err) => {
            console.error('[AGUI] Stream error:', err);
            setError(err.message || 'Connection error');
            setIsStreaming(false);
        };

        const handleComplete = () => {
            console.log('[AGUI] Stream complete');
            setIsStreaming(false);
        };

        // Start streaming
        streamRef.current = AGUIAPIService.streamChat(
            message,
            userId,
            threadId,
            handleEvent,
            handleError,
            handleComplete
        );
    }, []);

    /**
     * Reset conversation
     */
    const resetConversation = useCallback(async (threadId) => {
        try {
            await AGUIAPIService.resetConversation(threadId);
            setMessages([]);
            setToolCalls([]);
            setAgentState({});
            setError(null);
        } catch (err) {
            setError(err.message);
        }
    }, []);

    /**
     * Stop streaming
     */
    const stopStreaming = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.close();
            streamRef.current = null;
            setIsStreaming(false);
        }
    }, []);

    return {
        messages,
        toolCalls,
        agentState,
        isStreaming,
        error,
        sendMessage,
        resetConversation,
        stopStreaming,
    };
};

export default useAGUIEvents;
