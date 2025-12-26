// src/components/EventLogsPage.jsx
/**
 * EventLogsPage - Displays all AGUI events in a read-only log viewer
 */

import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Trash2, RefreshCw, Filter, Terminal } from 'lucide-react';
import eventLogger from '../utils/EventLogger';

// Event type colors
const eventTypeColors = {
    'RUN_STARTED': 'text-green-400',
    'RUN_FINISHED': 'text-green-400',
    'RUN_ERROR': 'text-red-400',
    'TEXT_MESSAGE_START': 'text-blue-400',
    'TEXT_MESSAGE_CONTENT': 'text-blue-300',
    'TEXT_MESSAGE_END': 'text-blue-400',
    'TOOL_CALL_START': 'text-purple-400',
    'TOOL_CALL_RESULT': 'text-purple-300',
    'STATE_SNAPSHOT': 'text-amber-400',
    'STATE_DELTA': 'text-amber-300',
};

const EventLogsPage = () => {
    const [events, setEvents] = useState([]);
    const [filter, setFilter] = useState('ALL');
    const [stats, setStats] = useState({});

    useEffect(() => {
        setEvents(eventLogger.getEvents());
        setStats(eventLogger.getStats());

        const unsubscribe = eventLogger.subscribe((newEvents) => {
            setEvents([...newEvents]);
            setStats(eventLogger.getStats());
        });

        return () => unsubscribe();
    }, []);

    const handleClear = () => {
        if (window.confirm('Clear all event logs?')) {
            eventLogger.clear();
        }
    };

    const handleRefresh = () => {
        setEvents(eventLogger.getEvents());
        setStats(eventLogger.getStats());
    };

    const filteredEvents = filter === 'ALL'
        ? events
        : events.filter(e => e.type === filter);

    const eventTypes = ['ALL', ...Object.keys(eventTypeColors)];

    const formatTimestamp = (isoString) => {
        const date = new Date(isoString);
        return date.toLocaleTimeString('en-US', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hour12: false
        }) + '.' + String(date.getMilliseconds()).padStart(3, '0');
    };

    return (
        <div className="min-h-screen p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mb-6"
                >
                    <div className="card">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                                <Link
                                    to="/"
                                    className="btn-secondary flex items-center gap-2 text-gray-400 no-underline"
                                >
                                    <ArrowLeft size={18} />
                                    Back to Chat
                                </Link>
                                <div>
                                    <h1 className="text-3xl font-bold text-gradient flex items-center gap-2">
                                        <Terminal className="w-8 h-8" />
                                        Event Logs
                                    </h1>
                                    <p className="text-gray-400 text-sm mt-1">
                                        Real-time AGUI Protocol Stream • {events.length} events logged
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-3">
                                <button
                                    onClick={handleRefresh}
                                    className="btn-secondary flex items-center gap-2"
                                >
                                    <RefreshCw size={16} />
                                    Refresh
                                </button>
                                <button
                                    onClick={handleClear}
                                    className="btn-secondary flex items-center gap-2 border-red-500/30 text-red-400 hover:bg-red-500/10"
                                >
                                    <Trash2 size={16} />
                                    Clear
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>

                {/* Stats & Filters */}
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 mb-6">
                    {/* Filters */}
                    <motion.div
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="card p-4 flex flex-col justify-center"
                    >
                        <div className="flex items-center gap-2 text-sm font-semibold text-gray-400 mb-2">
                            <Filter size={14} />
                            Filter Events
                        </div>
                        <select
                            value={filter}
                            onChange={(e) => setFilter(e.target.value)}
                            className="bg-black/30 border border-white/10 rounded-lg px-3 py-2 text-sm text-gray-200 outline-none focus:ring-1 focus:ring-purple-500"
                        >
                            {eventTypes.map(type => (
                                <option key={type} value={type} className="bg-gray-900">
                                    {type === 'ALL' ? 'All Events' : type}
                                </option>
                            ))}
                        </select>
                    </motion.div>

                    {/* Stats Bar */}
                    <motion.div
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        className="lg:col-span-3 card p-4"
                    >
                        <div className="flex flex-wrap gap-2">
                            {Object.entries(stats).map(([type, count]) => (
                                <div
                                    key={type}
                                    className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/5 flex items-center gap-2 text-xs"
                                >
                                    <div className={`w-2 h-2 rounded-full bg-current ${eventTypeColors[type] || 'text-gray-400'}`} />
                                    <span className="text-gray-400">{type}:</span>
                                    <span className={`font-bold ${eventTypeColors[type] || 'text-white'}`}>{count}</span>
                                </div>
                            ))}
                            {events.length === 0 && <span className="text-gray-500 text-sm">No events recorded</span>}
                        </div>
                    </motion.div>
                </div>

                {/* Events List */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="card p-0 overflow-hidden"
                >
                    <div className="max-h-[calc(100vh-320px)] overflow-y-auto scrollbar-thin">
                        {filteredEvents.length === 0 ? (
                            <div className="py-20 text-center text-gray-500">
                                <Terminal className="w-12 h-12 mx-auto mb-4 opacity-20" />
                                <p>No active protocol events recorded.</p>
                                <p className="text-xs mt-2">Interact with the agent to populate this log.</p>
                            </div>
                        ) : (
                            <table className="w-full text-left border-collapse">
                                <thead className="sticky top-0 bg-gray-900 border-b border-white/10 text-xs font-bold text-gray-500 uppercase tracking-wider">
                                    <tr>
                                        <th className="px-6 py-3 w-40">Timestamp</th>
                                        <th className="px-6 py-3 w-48">Event Type</th>
                                        <th className="px-6 py-3">Payload Data</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-white/5 font-mono text-xs">
                                    {filteredEvents.map((event) => (
                                        <tr key={event._id} className="hover:bg-white/5 transition-colors group">
                                            <td className="px-6 py-3 text-gray-500 whitespace-nowrap">
                                                {formatTimestamp(event._loggedAt)}
                                            </td>
                                            <td className={`px-6 py-3 font-bold whitespace-nowrap ${eventTypeColors[event.type] || 'text-white'}`}>
                                                {event.type}
                                            </td>
                                            <td className="px-6 py-3 text-gray-300">
                                                <div className="max-w-xl truncate group-hover:whitespace-normal group-hover:overflow-visible transition-all">
                                                    {event.type === 'TEXT_MESSAGE_CONTENT' ? (
                                                        <span>delta: <span className="text-blue-200">"{event.delta}"</span></span>
                                                    ) : event.type === 'TOOL_CALL_START' ? (
                                                        <span>name: <span className="text-purple-200">{event.tool_call_name}</span></span>
                                                    ) : event.type === 'TOOL_CALL_RESULT' ? (
                                                        <span>content: <span className="text-purple-200">{event.content?.substring(0, 150)}...</span></span>
                                                    ) : event.type === 'STATE_SNAPSHOT' ? (
                                                        <span>snapshot: <span className="text-amber-200">{JSON.stringify(event.snapshot)?.substring(0, 150)}...</span></span>
                                                    ) : (
                                                        <span>{JSON.stringify(event)}</span>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default EventLogsPage;
