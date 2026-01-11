
import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircleIcon, ExclamationIcon, InfoIcon } from './icons/Icons';

interface NotificationProps {
    message: string;
    type: 'success' | 'error' | 'info';
}

const icons = {
    success: <CheckCircleIcon className="w-6 h-6 text-pastel-green" />,
    error: <ExclamationIcon className="w-6 h-6 text-pastel-red" />,
    info: <InfoIcon className="w-6 h-6 text-pastel-blue" />,
};

const Notification: React.FC<NotificationProps> = ({ message, type }) => {
    return (
        <motion.div
            layout
            initial={{ opacity: 0, y: 50, scale: 0.3 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5, transition: { duration: 0.2 } }}
            className="fixed bottom-24 right-5 flex items-center gap-4 max-w-sm bg-pastel-panel p-4 rounded-lg border border-pastel-border shadow-2xl z-50"
        >
            {icons[type]}
            <p className="text-pastel-text-primary flex-grow">{message}</p>
        </motion.div>
    );
};

export default Notification;
