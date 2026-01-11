
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FileRecord } from '../types';
import { formatBytes, formatDate } from '../utils/formatters';
import { DocumentIcon, InboxIcon } from './icons/Icons';

interface FileListProps {
    files: FileRecord[];
    isScanning: boolean;
    selectedFiles: Set<string>;
    onToggleSelect: (fileId: string) => void;
    onToggleSelectAll: () => void;
}

const FileItem: React.FC<{ file: FileRecord; isSelected: boolean; onToggleSelect: (id: string) => void }> = ({ file, isSelected, onToggleSelect }) => {
    
    const renderStatus = () => {
        if (!file.status || file.status === 'idle') {
            return (
                <>
                    <td className="p-3 text-right font-mono text-pastel-text-secondary">{formatBytes(file.size)}</td>
                    <td className="p-3 text-right text-pastel-text-secondary hidden sm:table-cell">{formatDate(file.lastModified)}</td>
                </>
            );
        }
        return (
            <td colSpan={2} className="p-3">
                 <div className="flex items-center gap-2 w-full">
                     <div className="w-full bg-pastel-border rounded-full h-2.5">
                        <motion.div 
                            className={`h-2.5 rounded-full ${file.status === 'error' ? 'bg-pastel-red' : 'bg-pastel-green'}`} 
                            initial={{ width: 0 }}
                            animate={{ width: `${file.progress || 0}%` }}
                            transition={{ duration: 0.3 }}
                        ></motion.div>
                     </div>
                     <span className="text-xs font-mono w-16 text-right text-pastel-text-secondary">
                        {file.status === 'completed' && 'Done'}
                        {file.status === 'uploading' && `${file.progress}%`}
                        {file.status === 'error' && 'Failed'}
                        {file.status === 'queued' && 'Queued'}
                     </span>
                 </div>
            </td>
        );
    };

    return (
        <motion.tr
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className={`border-b border-pastel-border hover:bg-pastel-bg transition-colors ${isSelected ? 'bg-pastel-blue/20' : ''}`}
        >
            <td className="p-3 text-center">
                <input 
                    type="checkbox" 
                    checked={isSelected} 
                    onChange={() => onToggleSelect(file.id)}
                    className="w-4 h-4 rounded bg-pastel-bg border-pastel-border text-pastel-blue focus:ring-pastel-blue"
                />
            </td>
            <td className="p-3 flex items-center gap-3">
                <DocumentIcon className="w-5 h-5 text-pastel-text-secondary flex-shrink-0" />
                <div className="truncate">
                    <p className="font-medium text-pastel-text-primary">{file.name}</p>
                    <p className="text-xs text-pastel-text-secondary truncate">{file.path}</p>
                </div>
            </td>
            {renderStatus()}
        </motion.tr>
    );
};

const FileList: React.FC<FileListProps> = ({ files, isScanning, selectedFiles, onToggleSelect, onToggleSelectAll }) => {
    const isAllSelected = files.length > 0 && selectedFiles.size === files.length;

    const renderContent = () => {
        if (isScanning) {
            return (
                <div className="flex flex-col items-center justify-center h-full p-8 text-pastel-text-secondary">
                    <div className="w-12 h-12 border-4 border-pastel-text-secondary border-t-transparent rounded-full animate-spin mb-4"></div>
                    <p className="text-lg font-medium">Scanning for files...</p>
                </div>
            );
        }
        if (files.length === 0) {
            return (
                <div className="flex flex-col items-center justify-center h-full p-8 text-pastel-text-secondary">
                    <InboxIcon className="w-16 h-16 mb-4" />
                    <h3 className="text-xl font-semibold">No Files Found</h3>
                    <p>Select a directory and start a scan to see results.</p>
                </div>
            );
        }

        return (
            <div className="overflow-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-pastel-panel border-b border-pastel-border sticky top-0 z-10">
                        <tr>
                            <th className="p-3 text-center w-12">
                                <input 
                                    type="checkbox" 
                                    checked={isAllSelected}
                                    onChange={onToggleSelectAll}
                                    className="w-4 h-4 rounded bg-pastel-bg border-pastel-border text-pastel-blue focus:ring-pastel-blue"
                                />
                            </th>
                            <th className="p-3 font-semibold">Name</th>
                            <th className="p-3 font-semibold text-right">Size</th>
                            <th className="p-3 font-semibold text-right hidden sm:table-cell">Last Modified</th>
                        </tr>
                    </thead>
                    <tbody>
                       <AnimatePresence>
                           {files.map(file => (
                               <FileItem 
                                   key={file.id} 
                                   file={file} 
                                   isSelected={selectedFiles.has(file.id)}
                                   onToggleSelect={onToggleSelect}
                               />
                           ))}
                       </AnimatePresence>
                    </tbody>
                </table>
            </div>
        );
    };

    return (
        <div className="flex-grow flex flex-col overflow-hidden">
            {renderContent()}
        </div>
    );
};

export default FileList;
   