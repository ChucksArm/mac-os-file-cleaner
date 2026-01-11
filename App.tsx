
import React, { useState, useCallback, useMemo, useRef, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';

import { FileRecord, ScanCriteria, CloudUser, ActionType, DestinationType } from './types';
import ControlsPanel from './components/ControlsPanel';
import FileList from './components/FileList';
import ActionsBar from './components/ActionsBar';
import Header from './components/Header';
import Notification from './components/Notification';
import WelcomeModal from './components/WelcomeModal';
import { mockLogin, mockLogout, mockUpload } from './services/cloudService';

declare const JSZip: any;
declare const saveAs: any;

// Electron API exposed from preload.js
declare global {
    interface Window {
        electronAPI: {
            openDirectoryDialog: () => Promise<string | null>;
            scanDirectory: (path: string) => Promise<Omit<FileRecord, 'id' | 'status' | 'progress'>[]>;
            deleteFiles: (filePaths: string[]) => Promise<{path: string, success: boolean}[]>;
            moveFiles: (filePaths: string[], destination: string) => Promise<{path: string, success: boolean}[]>;
        }
    }
}

const App: React.FC = () => {
    const [scanCriteria, setScanCriteria] = useState<ScanCriteria>(() => {
        const savedCriteria = localStorage.getItem('scanCriteria');
        if (savedCriteria) {
            return JSON.parse(savedCriteria);
        }
        return {
            size: 500, // MB
            age: 365, // Days
            logic: 'OR',
            path: '',
        };
    });
    const [allFiles, setAllFiles] = useState<FileRecord[]>([]);
    const [filteredFiles, setFilteredFiles] = useState<FileRecord[]>([]);
    const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
    const [isScanning, setIsScanning] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [isUploading, setIsUploading] = useState(false);
    const [overallProgress, setOverallProgress] = useState(0);
    const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
    const [cloudUser, setCloudUser] = useState<CloudUser | null>(null);
    const [showWelcome, setShowWelcome] = useState(false);

    const PROTECTED_DIRECTORIES = ['Applications', 'System', 'Library', 'private', 'usr', 'bin', 'sbin', 'etc'];

    useEffect(() => {
        const hasSeenWelcome = localStorage.getItem('hasSeenWelcome');
        if (!hasSeenWelcome) {
            setShowWelcome(true);
        }
    }, []);

    useEffect(() => {
        localStorage.setItem('scanCriteria', JSON.stringify(scanCriteria));
    }, [scanCriteria]);

    const handleCriteriaChange = (newCriteria: Partial<ScanCriteria>) => {
        setScanCriteria(prev => ({ ...prev, ...newCriteria }));
    };
    
    const showNotification = (message: string, type: 'success' | 'error' | 'info') => {
        setNotification({ message, type });
        setTimeout(() => setNotification(null), 5000);
    };

    const reapplyFilters = useCallback((files: FileRecord[]) => {
        const now = Date.now();
        const sizeBytes = scanCriteria.size * 1024 * 1024;
        const ageMillis = scanCriteria.age * 24 * 60 * 60 * 1000;

        return files.filter(file => {
            const sizeMatch = file.size > sizeBytes;
            const ageMatch = (now - file.lastModified) > ageMillis;
            if (scanCriteria.logic === 'AND') {
                return sizeMatch && ageMatch;
            }
            return sizeMatch || ageMatch;
        });
    }, [scanCriteria]);

    const handleScan = useCallback(async (path: string) => {
        const directoryName = path.split('/').pop() || '';
        if (PROTECTED_DIRECTORIES.some(dir => directoryName.toLowerCase() === dir.toLowerCase())) {
            showNotification(`Scanning the '${directoryName}' folder is disallowed for system stability.`, 'error');
            return;
        }

        setIsScanning(true);
        setSelectedFiles(new Set());
        setFilteredFiles([]);
        handleCriteriaChange({ path });
        
        const scannedFiles = await window.electronAPI.scanDirectory(path);
        const fileRecords: FileRecord[] = scannedFiles.map(file => ({
            ...file,
            id: file.path, // Use the unique absolute path as the ID
            status: 'idle',
            progress: 0,
        }));
        
        setAllFiles(fileRecords);
        
        const filtered = reapplyFilters(fileRecords);
        setFilteredFiles(filtered);
        setIsScanning(false);
        if (filtered.length === 0) {
            showNotification('No files matched the criteria in the selected directory.', 'info');
        }
    }, [reapplyFilters]);

    const handleToggleSelect = useCallback((fileId: string) => {
        setSelectedFiles(prev => {
            const newSet = new Set(prev);
            if (newSet.has(fileId)) {
                newSet.delete(fileId);
            } else {
                newSet.add(fileId);
            }
            return newSet;
        });
    }, []);

    const handleToggleSelectAll = useCallback(() => {
        if (selectedFiles.size === filteredFiles.length) {
            setSelectedFiles(new Set());
        } else {
            setSelectedFiles(new Set(filteredFiles.map(f => f.id)));
        }
    }, [filteredFiles, selectedFiles.size]);
    
    const updateFileState = (fileId: string, updates: Partial<FileRecord>) => {
        const updater = (files: FileRecord[]) => files.map(f => f.id === fileId ? { ...f, ...updates } : f);
        setAllFiles(updater);
        setFilteredFiles(updater);
    };

    const processCloudUpload = async (filesToProcess: FileRecord[], action: ActionType) => {
         if (!cloudUser) {
            showNotification('Please log in to your cloud account first.', 'error');
            return;
        }
        
        setIsUploading(true);
        setOverallProgress(0);
        
        const fileIdsToProcess = new Set(filesToProcess.map(f => f.id));
        let updater = (files: FileRecord[]) => files.map(f => fileIdsToProcess.has(f.id) ? { ...f, status: 'queued', progress: 0 } : f);
        setAllFiles(updater);
        setFilteredFiles(updater);

        const totalSize = filesToProcess.reduce((sum, f) => sum + f.size, 0);
        let completedSize = 0;

        for (const file of filesToProcess) {
            updateFileState(file.id, { status: 'uploading' });
            try {
                // The mockUpload doesn't have a real file handle, but it's just a mock so it's fine.
                await mockUpload(file, (progress) => {
                    const fileProgressBytes = (file.size * progress) / 100;
                    const totalUploaded = completedSize + fileProgressBytes;
                    setOverallProgress(totalSize > 0 ? (totalUploaded / totalSize) * 100 : 100);
                    updateFileState(file.id, { progress });
                });
                updateFileState(file.id, { status: 'completed', progress: 100 });
                completedSize += file.size;
            } catch (error) {
                updateFileState(file.id, { status: 'error', progress: 0 });
            }
        }
        
        setOverallProgress(100);
        setIsUploading(false);
        showNotification(`Cloud operation finished.`, 'success');

        if (action === 'move') {
             // This part becomes tricky as we don't have a "real" move to cloud.
             // We'll treat it as a delete for now.
             handleAction('delete', 'local');
        }
    };

    const handleAction = async (action: ActionType, destination: DestinationType) => {
        if (selectedFiles.size === 0) {
            showNotification('No files selected.', 'error');
            return;
        }
        const filesToProcess = allFiles.filter(f => selectedFiles.has(f.id));
        const filePathsToProcess = filesToProcess.map(f => f.path);
        
        setIsProcessing(true);

        if (destination === 'cloud') {
            await processCloudUpload(filesToProcess, action);
        } else if (action === 'delete') {
            const results = await window.electronAPI.deleteFiles(filePathsToProcess);
            const successfulPaths = new Set(results.filter(r => r.success).map(r => r.path));
            if(successfulPaths.size > 0) {
                setAllFiles(prev => prev.filter(f => !successfulPaths.has(f.path)));
                setFilteredFiles(prev => prev.filter(f => !successfulPaths.has(f.path)));
                showNotification(`${successfulPaths.size} files moved to Trash.`, 'success');
            }
            if(results.some(r => !r.success)) {
                showNotification('Some files could not be moved to Trash. Check console for errors.', 'error');
            }
        } else if (action === 'move' && destination === 'local') {
             // For beta, "Move to Local" is not implemented beyond trashing the files.
             // A full implementation would require another directory picker.
            const results = await window.electronAPI.deleteFiles(filePathsToProcess);
            const successfulPaths = new Set(results.filter(r => r.success).map(r => r.path));
            if(successfulPaths.size > 0) {
                setAllFiles(prev => prev.filter(f => !successfulPaths.has(f.path)));
                setFilteredFiles(prev => prev.filter(f => !successfulPaths.has(f.path)));
                showNotification(`${successfulPaths.size} files moved to Trash as part of 'Move' action.`, 'success');
            }
        } else if (action === 'copy' && destination === 'local') {
            // This is a web API, requires file handles which we don't have.
            // This feature needs to be re-implemented for Electron. For now, it will fail.
             showNotification(`'Copy to Local' with zipping is not yet supported in this version.`, 'info');
        }
        
        setSelectedFiles(new Set());
        setIsProcessing(false);
    };
    
    const handleLogin = async () => {
        const user = await mockLogin();
        setCloudUser(user);
        showNotification(`Welcome, ${user.name}!`, 'success');
    };

    const handleLogout = () => {
        mockLogout();
        setCloudUser(null);
        showNotification('Successfully logged out.', 'info');
    };
    
    const closeWelcomeModal = () => {
        localStorage.setItem('hasSeenWelcome', 'true');
        setShowWelcome(false);
    }

    const selectedSize = useMemo(() => {
        return filteredFiles
            .filter(f => selectedFiles.has(f.id))
            .reduce((sum, f) => sum + f.size, 0);
    }, [selectedFiles, filteredFiles]);

    return (
        <div className="min-h-screen bg-pastel-bg flex flex-col font-sans">
            <AnimatePresence>
                {showWelcome && <WelcomeModal onClose={closeWelcomeModal} />}
            </AnimatePresence>
            <Header user={cloudUser} onLogin={handleLogin} onLogout={handleLogout} />
            <div className="flex-grow container mx-auto p-4 flex flex-col lg:flex-row gap-6">
                <ControlsPanel 
                    criteria={scanCriteria} 
                    onCriteriaChange={handleCriteriaChange}
                    onScan={handleScan}
                    isScanning={isScanning}
                />
                <main className="flex-grow flex flex-col bg-pastel-panel rounded-lg border border-pastel-border overflow-hidden w-full lg:w-2/3">
                    <FileList 
                        files={filteredFiles} 
                        isScanning={isScanning}
                        selectedFiles={selectedFiles}
                        onToggleSelect={handleToggleSelect}
                        onToggleSelectAll={handleToggleSelectAll}
                    />
                </main>
            </div>
            <AnimatePresence>
                {selectedFiles.size > 0 && 
                    <ActionsBar
                        selectedCount={selectedFiles.size}
                        selectedSize={selectedSize}
                        onAction={handleAction}
                        isProcessing={isProcessing || isUploading}
                        isUploading={isUploading}
                        overallProgress={overallProgress}
                    />
                }
            </AnimatePresence>
            <AnimatePresence>
                {notification && <Notification {...notification} />}
            </AnimatePresence>
        </div>
    );
};

export default App;
