
import React, { useState } from 'react';
import { ScanCriteria } from '../types';
import { FolderOpenIcon, SearchIcon } from './icons/Icons';

interface ControlsPanelProps {
    criteria: ScanCriteria;
    onCriteriaChange: (newCriteria: Partial<ScanCriteria>) => void;
    onScan: (path: string) => void;
    isScanning: boolean;
}

const ControlsPanel: React.FC<ControlsPanelProps> = ({ criteria, onCriteriaChange, onScan, isScanning }) => {
    
    const handleDirectorySelect = async () => {
        const path = await window.electronAPI.openDirectoryDialog();
        if (path) {
            onScan(path);
        }
    };

    return (
        <aside className="w-full lg:w-1/3 bg-pastel-panel p-5 rounded-lg border border-pastel-border flex flex-col gap-6 h-fit shadow-sm">
            <div>
                <h2 className="text-lg font-semibold text-pastel-text-primary mb-2">1. Select Directory</h2>
                <button 
                    onClick={handleDirectorySelect} 
                    className="w-full flex items-center justify-center gap-2 bg-pastel-bg border border-pastel-border px-4 py-3 rounded-lg hover:bg-pastel-blue hover:text-white transition-colors"
                >
                    <FolderOpenIcon className="w-6 h-6" />
                    <span className="font-medium truncate">{criteria.path || 'Choose a folder to scan'}</span>
                </button>
                <p className="text-xs text-pastel-text-secondary mt-2">
                   For your safety, avoid system folders. Files you delete will be moved to the Trash Bin.
                </p>
            </div>
            
            <div>
                <h2 className="text-lg font-semibold text-pastel-text-primary mb-3">2. Set Filters</h2>
                
                <div className="space-y-4">
                    <div>
                        <label htmlFor="size" className="block text-sm font-medium text-pastel-text-secondary mb-1">
                            File size larger than: <span className="font-bold text-pastel-blue">{criteria.size} MB</span>
                        </label>
                        <input
                            id="size"
                            type="range"
                            min="10"
                            max="5000"
                            step="10"
                            value={criteria.size}
                            onChange={(e) => onCriteriaChange({ size: parseInt(e.target.value) })}
                            className="w-full h-2 bg-pastel-border rounded-lg appearance-none cursor-pointer"
                        />
                    </div>
                    <div>
                        <label htmlFor="age" className="block text-sm font-medium text-pastel-text-secondary mb-1">
                           File older than: <span className="font-bold text-pastel-blue">{criteria.age} days</span>
                        </label>
                        <input
                            id="age"
                            type="range"
                            min="30"
                            max="1825" // 5 years
                            step="30"
                            value={criteria.age}
                            onChange={(e) => onCriteriaChange({ age: parseInt(e.target.value) })}
                            className="w-full h-2 bg-pastel-border rounded-lg appearance-none cursor-pointer"
                        />
                    </div>
                    <div className="flex justify-center bg-pastel-bg border border-pastel-border rounded-lg p-1">
                        <button
                            onClick={() => onCriteriaChange({ logic: 'OR' })}
                            className={`w-1/2 py-1.5 text-sm font-semibold rounded-md transition-colors ${criteria.logic === 'OR' ? 'bg-pastel-blue text-white' : 'text-pastel-text-secondary'}`}
                        >
                            Size OR Age
                        </button>
                        <button
                            onClick={() => onCriteriaChange({ logic: 'AND' })}
                            className={`w-1/2 py-1.5 text-sm font-semibold rounded-md transition-colors ${criteria.logic === 'AND' ? 'bg-pastel-blue text-white' : 'text-pastel-text-secondary'}`}
                        >
                            Size AND Age
                        </button>
                    </div>
                </div>
            </div>

            <div>
                <button
                    onClick={() => onScan(criteria.path)}
                    disabled={isScanning || !criteria.path}
                    className="w-full flex items-center justify-center gap-2 bg-pastel-green text-pastel-text-primary px-4 py-3 rounded-lg font-bold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
                >
                    {isScanning ? (
                        <>
                            <div className="w-5 h-5 border-2 border-pastel-text-primary border-t-transparent rounded-full animate-spin"></div>
                            <span>Scanning...</span>
                        </>
                    ) : (
                        <>
                           <SearchIcon className="w-6 h-6" />
                           <span>Rescan Directory</span>
                        </>
                    )}
                </button>
            </div>
        </aside>
    );
};

export default ControlsPanel;
