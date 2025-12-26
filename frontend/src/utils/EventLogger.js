// src/utils/EventLogger.js
/**
 * EventLogger - Captures and stores all AGUI events for viewing
 */

class EventLogger {
    constructor() {
        this.events = [];
        this.maxEvents = 1000; // Keep last 1000 events
        this.listeners = [];
    }

    /**
     * Log an event
     */
    log(event) {
        const logEntry = {
            ...event,
            _loggedAt: new Date().toISOString(),
            _id: `log_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        };

        this.events.unshift(logEntry); // Add to beginning

        // Trim if too many events
        if (this.events.length > this.maxEvents) {
            this.events = this.events.slice(0, this.maxEvents);
        }

        // Notify listeners
        this.listeners.forEach(listener => listener(this.events));

        return logEntry;
    }

    /**
     * Get all events
     */
    getEvents() {
        return [...this.events];
    }

    /**
     * Clear all events
     */
    clear() {
        this.events = [];
        this.listeners.forEach(listener => listener(this.events));
    }

    /**
     * Subscribe to event updates
     */
    subscribe(callback) {
        this.listeners.push(callback);
        // Return unsubscribe function
        return () => {
            this.listeners = this.listeners.filter(l => l !== callback);
        };
    }

    /**
     * Filter events by type
     */
    filterByType(type) {
        return this.events.filter(e => e.type === type);
    }

    /**
     * Get statistics
     */
    getStats() {
        const stats = {};
        this.events.forEach(event => {
            stats[event.type] = (stats[event.type] || 0) + 1;
        });
        return stats;
    }
}

// Singleton instance
const eventLogger = new EventLogger();

export default eventLogger;
