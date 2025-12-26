// src/components/StateViewer.jsx
/**
 * StateViewer - Displays real-time agent state
 */

import { motion } from 'framer-motion';
import { Database, DollarSign, User, CreditCard } from 'lucide-react';

export const StateViewer = ({ state }) => {
    if (!state || Object.keys(state).length === 0) {
        return null;
    }

    return (
        <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="card space-y-4"
        >
            <div className="flex items-center gap-2 mb-4">
                <Database className="w-5 h-5 text-agui-400" />
                <h3 className="text-lg font-semibold text-gray-200">Agent State</h3>
            </div>

            <div className="space-y-3">
                {state.user_id && (
                    <div className="flex items-center justify-between p-3 bg-black/30 rounded-lg">
                        <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-purple-400" />
                            <span className="text-sm text-gray-400">User ID</span>
                        </div>
                        <span className="text-sm font-mono text-gray-200">{state.user_id}</span>
                    </div>
                )}

                {state.balance !== undefined && (
                    <motion.div
                        key={state.balance}
                        initial={{ scale: 1.05 }}
                        animate={{ scale: 1 }}
                        className="flex items-center justify-between p-3 bg-gradient-to-br from-green-500/10 to-green-600/10 border border-green-500/30 rounded-lg"
                    >
                        <div className="flex items-center gap-2">
                            <DollarSign className="w-4 h-4 text-green-400" />
                            <span className="text-sm text-gray-400">Account Balance</span>
                        </div>
                        <span className="text-lg font-bold text-green-400">
                            ${state.balance.toFixed(2)}
                        </span>
                    </motion.div>
                )}

                {state.card_status && (
                    <div className="flex items-center justify-between p-3 bg-black/30 rounded-lg">
                        <div className="flex items-center gap-2">
                            <CreditCard className="w-4 h-4 text-purple-400" />
                            <span className="text-sm text-gray-400">Card Status</span>
                        </div>
                        <span className={`text-sm font-semibold ${state.card_status === 'active' ? 'text-green-400' : 'text-red-400'
                            }`}>
                            {state.card_status}
                        </span>
                    </div>
                )}

                {/* Display any other state properties */}
                {Object.entries(state).map(([key, value]) => {
                    if (['user_id', 'balance', 'card_status'].includes(key)) return null;

                    return (
                        <div key={key} className="flex items-center justify-between p-3 bg-black/30 rounded-lg">
                            <span className="text-sm text-gray-400 capitalize">
                                {key.replace(/_/g, ' ')}
                            </span>
                            <span className="text-sm text-gray-200 font-mono max-w-[200px] truncate">
                                {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                            </span>
                        </div>
                    );
                })}
            </div>

            <div className="pt-3 border-t border-white/10">
                <div className="text-xs text-gray-500 text-center">
                    Live State Sync • AG-UI Protocol
                </div>
            </div>
        </motion.div>
    );
};

export default StateViewer;
