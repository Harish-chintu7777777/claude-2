// src/services/api.js
/**
 * API Service - Handles communication with AG-UI backend
 */

const API_BASE_URL = 'http://localhost:8000';

export class AGUIAPIService {
    /**
     * Connect to chat endpoint and stream AG-UI events
     * @param {string} message - User message
     * @param {string} userId - User ID
     * @param {Function} onEvent - Callback for each event
     * @param {Function} onError - Error callback
     * @param {Function} onComplete - Completion callback
     * @returns {EventSource} - The EventSource connection
     */
    static streamChat(message, userId, threadId, onEvent, onError, onComplete) {
        // Create URL with query parameters
        const url = `${API_BASE_URL}/api/chat`;

        // Use POST with SSE - we'll send the message via POST first, then stream
        // Actually, with EventSource, we need to use GET or modify for POST
        // Let's use fetch with ReadableStream instead

        const controller = new AbortController();

        fetch(url, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'text/event-stream',
            },
            body: JSON.stringify({
                message,
                user_id: userId,
                thread_id: threadId,
            }),
            signal: controller.signal,
        })
            .then(async (response) => {
                if (!response.ok) {
                    throw new Error(`HTTP error! status: ${response.status}`);
                }

                const reader = response.body.getReader();
                const decoder = new TextDecoder();
                let buffer = '';

                while (true) {
                    const { done, value } = await reader.read();

                    if (done) {
                        break;
                    }

                    // Decode chunk and add to buffer
                    buffer += decoder.decode(value, { stream: true });

                    // Process complete SSE messages
                    const lines = buffer.split('\n');
                    buffer = lines.pop() || ''; // Keep incomplete line in buffer

                    for (const line of lines) {
                        if (line.startsWith('data: ')) {
                            try {
                                const eventData = JSON.parse(line.slice(6));
                                onEvent(eventData);
                            } catch (e) {
                                console.error('Error parsing event:', e);
                            }
                        }
                    }
                }

                onComplete();
            })
            .catch((error) => {
                if (error.name !== 'AbortError') {
                    onError(error);
                }
            });

        // Return a way to cancel the stream
        return {
            close: () => controller.abort()
        };
    }

    /**
     * Reset conversation
     */
    static async resetConversation(threadId) {
        const response = await fetch(`${API_BASE_URL}/api/reset`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ thread_id: threadId }),
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return response.json();
    }

    /**
     * Get available tools
     */
    static async getTools() {
        const response = await fetch(`${API_BASE_URL}/api/tools`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return response.json();
    }

    /**
     * Get available users
     */
    static async getUsers() {
        const response = await fetch(`${API_BASE_URL}/api/users`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return response.json();
    }

    /**
     * Health check
     */
    static async healthCheck() {
        const response = await fetch(`${API_BASE_URL}/api/health`);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        return response.json();
    }
}

export default AGUIAPIService;
