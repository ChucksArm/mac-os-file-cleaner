
export interface ScanCriteria {
    size: number; // in MB
    age: number; // in days
    logic: 'AND' | 'OR';
    path: string;
}

export interface FileRecord {
    id: string;
    name: string;
    path: string; // Absolute path
    size: number; // in bytes
    lastModified: number; // timestamp
    status?: 'idle' | 'queued' | 'uploading' | 'completed' | 'error';
    progress?: number; // 0-100
}

export interface CloudUser {
    name: string;
    email: string;
    avatarUrl: string;
}

export type ActionType = 'copy' | 'move' | 'delete';
export type DestinationType = 'local' | 'cloud';
