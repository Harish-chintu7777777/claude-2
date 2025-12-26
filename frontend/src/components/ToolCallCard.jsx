// src/components/ToolCallCard.jsx
/**
 * ToolCallCard - Displays tool execution status and results
 */

import { motion } from 'framer-motion';
import { Wrench, CheckCircle2, XCircle, Loader2 } from 'lucide-react';

export const ToolCallCard = ({ toolCall }) => {
    const { name, status, result, timestamp } = toolCall;

    const getStatusIcon = () => {
        switch (status) {
            case 'success':
                return <CheckCircle2 className="w-5 h-5 text-green-400" />;
            case 'error':
                return <XCircle className="w-5 h-5 text-red-400" />;
            case 'pending':
            default:
                return <Loader2 className="w-5 h-5 text-agui-400 animate-spin" />;
        }
    };

    const getStatusColor = () => {
        switch (status) {
            case 'success':
                return 'border-green-500/50';
            case 'error':
                return 'border-red-500/50';
            case 'pending':
            default:
                return 'border-agui-500/50';
        }
    };

    const formatToolName = (name) => {
        return name
            .split('_')
            .map(word => word.charAt(0).toUpperCase() + word.slice(1))
            .join(' ');
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`tool-call-card ${getStatusColor()}`}
        >
            <div className="flex items-start gap-4">
                <div className="flex-shrink-0 mt-1">
                    {getStatusIcon()}
                </div>

                <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-2">
                        <Wrench className="w-4 h-4 text-purple-400" />
                        <h4 className="text-sm font-semibold text-gray-200">
                            {formatToolName(name)}
                        </h4>
                        {status === 'pending' && (
                            <span className="state-badge bg-agui-500/20 text-agui-300">
                                Executing...
                            </span>
                        )}
                    </div>

                    {result && (
                        <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-3 p-3 bg-black/30 rounded-lg"
                        >
                            <div className="text-xs font-mono text-gray-400">
                                {result.message && (
                                    <div className="mb-2 text-gray-300">{result.message}</div>
                                )}

                                {result.balance !== undefined && (
                                    <div className="flex justify-between">
                                        <span>Balance:</span>
                                        <span className="text-green-400 font-semibold">
                                            ${result.balance?.toFixed(2)}
                                        </span>
                                    </div>
                                )}

                                {result.transactions && (
                                    <div className="mt-2">
                                        <div className="text-gray-300 mb-1">Transactions: {result.count}</div>
                                    </div>
                                )}

                                {result.issue_id && (
                                    <div className="flex justify-between">
                                        <span>Ticket ID:</span>
                                        <span className="text-purple-400">{result.issue_id}</span>
                                    </div>
                                )}

                                {result.details && (
                                    <div className="mt-2 space-y-1">
                                        <div className="text-gray-300">Account Details:</div>
                                        <div className="pl-3 space-y-1">
                                            {result.details.name && <div>Name: {result.details.name}</div>}
                                            {result.details.email && <div>Email: {result.details.email}</div>}
                                            {result.details.card_status && (
                                                <div>
                                                    Card Status:{' '}
                                                    <span className={
                                                        result.details.card_status === 'active'
                                                            ? 'text-green-400'
                                                            : 'text-red-400'
                                                    }>
                                                        {result.details.card_status}
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </div>
            </div>
        </motion.div>
    );
};

export default ToolCallCard;
