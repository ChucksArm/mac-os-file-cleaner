import React, { useState } from 'react';
// FIX: Import AnimatePresence from framer-motion.
import { motion, AnimatePresence } from 'framer-motion';
import { ActionType, DestinationType } from '../types';
import { formatBytes } from '../utils/formatters';
import { CopyIcon, MoveIcon, TrashIcon, ChevronUpIcon, CloudIcon, HardDriveIcon } from './icons/Icons';

interface ActionsBarProps {
    selectedCount: number;
    selectedSize: number;
    onAction: (action: ActionType, destination: DestinationType) => void;
    isProcessing: boolean;
    isUploading: boolean;
    overallProgress: number;
}

const ActionButton: React.FC<{
    icon: React.ReactNode;
    label: string;
    onClick: any;
    colorClass: string;
    isProcessing: boolean;
}> = ({ icon, label, onClick, colorClass, isProcessing }) => {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    const handleAction = (destination: DestinationType) => {
        const actionType = label.toLowerCase() as ActionType;
        onClick(actionType, destination);
        setIsMenuOpen(false);
    }
    
    if (label === 'Delete') {
        return (
             <button
                onClick={() => onClick('delete', 'local')}
                disabled={isProcessing}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors disabled:opacity-50 ${colorClass}`}
            >
                {icon}
                <span>{label}</span>
            </button>
        )
    }

    return (
        <div className="relative">
            <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                disabled={isProcessing}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors disabled:opacity-50 ${colorClass}`}
            >
                {icon}
                <span>{label}</span>
                <ChevronUpIcon className={`w-4 h-4 transition-transform ${isMenuOpen ? 'rotate-0' : 'rotate-180'}`} />
            </button>
            {isMenuOpen && (
                <motion.div 
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="absolute bottom-full mb-2 w-48 bg-pastel-panel border border-pastel-border rounded-lg shadow-xl p-2 z-20"
                >
                    <button onClick={() => handleAction('local')} className="w-full flex items-center gap-3 p-2 rounded-md hover:bg-pastel-border text-left">
                        <HardDriveIcon className="w-5 h-5"/>
                        <span>Local Drive</span>
                    </button>
                    <button onClick={() => handleAction('cloud')} className="w-full flex items-center gap-3 p-2 rounded-md hover:bg-pastel-border text-left">
                        <CloudIcon className="w-5 h-5"/>
                        <span>Cloud Storage</span>
                    </button>
                </motion.div>
            )}
        </div>
    );
};

const ActionsBar: React.FC<ActionsBarProps> = ({ selectedCount, selectedSize, onAction, isProcessing, isUploading, overallProgress }) => {
    return (
        <motion.div
            initial={{ y: "100%" }}
            animate={{ y: "0%" }}
            exit={{ y: "100%" }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="sticky bottom-0 bg-pastel-panel/80 backdrop-blur-sm border-t border-pastel-border"
        >
            <div className="container mx-auto p-4 flex justify-between items-center">
                <div>
                    <span className="font-bold text-pastel-text-primary">{selectedCount}</span>
                    <span className="text-pastel-text-secondary"> files selected </span>
                    <span className="font-mono text-pastel-blue">({formatBytes(selectedSize)})</span>
                </div>
                <div className="flex items-center gap-3">
                     <ActionButton 
                        icon={<CopyIcon className="w-5 h-5" />} 
                        label="Copy" 
                        onClick={onAction}
                        colorClass="bg-pastel-blue text-white"
                        isProcessing={isProcessing}
                    />
                    <ActionButton 
                        icon={<MoveIcon className="w-5 h-5" />} 
                        label="Move" 
                        onClick={onAction}
                        colorClass="bg-pastel-blue text-white"
                        isProcessing={isProcessing}
                    />
                     <ActionButton 
                        icon={<TrashIcon className="w-5 h-5" />} 
                        label="Delete" 
                        onClick={onAction}
                        colorClass="bg-pastel-red text-white"
                        isProcessing={isProcessing}
                    />
                </div>
            </div>
            <AnimatePresence>
            {isUploading && (
                <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="w-full overflow-hidden"
                >
                    <div className="w-full bg-pastel-border h-2">
                        <div 
                            className="bg-pastel-blue h-2 transition-all duration-300 ease-linear" 
                            style={{ width: `${overallProgress}%` }}
                        ></div>
                    </div>
                </motion.div>
            )}
            </AnimatePresence>
        </motion.div>
    );
};

export default ActionsBar;