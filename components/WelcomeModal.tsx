
import React from 'react';
import { motion } from 'framer-motion';
import { InfoIcon, ShieldCheckIcon, AlertTriangleIcon } from './icons/Icons';

interface WelcomeModalProps {
    onClose: () => void;
}

const WelcomeModal: React.FC<WelcomeModalProps> = ({ onClose }) => {
    return (
        <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
        >
            <motion.div
                initial={{ y: -50, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: 50, opacity: 0 }}
                className="bg-pastel-panel rounded-xl shadow-2xl max-w-lg w-full p-6 border border-pastel-border"
            >
                <div className="flex items-center gap-3 mb-4">
                    <InfoIcon className="w-8 h-8 text-pastel-blue" />
                    <h2 className="text-2xl font-bold text-pastel-text-primary">Welcome to File Cleaner!</h2>
                </div>
                <p className="text-pastel-text-secondary mb-5">
                    This is a beta application. Please read the following before you begin:
                </p>
                
                <ul className="space-y-4 text-pastel-text-primary">
                    <li className="flex items-start gap-3">
                        <AlertTriangleIcon className="w-6 h-6 text-pastel-red flex-shrink-0 mt-0.5" />
                        <div>
                            <h3 className="font-semibold">This App Modifies Your Files</h3>
                            <p className="text-sm text-pastel-text-secondary">
                                Unlike a web app, this tool has permission to access your file system. Actions like "Delete" and "Move" are **real** and will affect your files. Please be careful.
                            </p>
                        </div>
                    </li>
                     <li className="flex items-start gap-3">
                        <ShieldCheckIcon className="w-6 h-6 text-pastel-green flex-shrink-0 mt-0.5" />
                        <div>
                            <h3 className="font-semibold">Safety First: Using the Trash</h3>
                            <p className="text-sm text-pastel-text-secondary">
                                To prevent accidental data loss, the "Delete" action will move files to your Mac's **Trash Bin** instead of permanently erasing them. You can restore them from the Trash if you make a mistake.
                            </p>
                        </div>
                    </li>
                </ul>

                <button
                    onClick={onClose}
                    className="mt-6 w-full bg-pastel-blue text-white font-bold py-3 rounded-lg hover:opacity-90 transition-opacity"
                >
                    I Understand, Let's Get Started!
                </button>
            </motion.div>
        </motion.div>
    );
};

export default WelcomeModal;
