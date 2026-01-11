
import { CloudUser, FileRecord } from '../types';

// This is a mock service. In a real application, this would use
// Google's OAuth2 and Google Drive APIs.

export const mockLogin = (): Promise<CloudUser> => {
    return new Promise((resolve) => {
        setTimeout(() => {
            resolve({
                name: 'Alex Doe',
                email: 'alex.doe@example.com',
                avatarUrl: 'https://picsum.photos/id/237/100/100',
            });
        }, 1000);
    });
};

export const mockLogout = (): void => {
    // In a real app, this would clear tokens and session data.
    console.log('User logged out.');
};

export const mockUpload = (
    file: FileRecord,
    onProgress: (progress: number) => void
): Promise<void> => {
    return new Promise((resolve, reject) => {
        const uploadTime = 1000 + Math.random() * 2000; // 1-3 seconds per file
        let progress = 0;
        
        const interval = setInterval(() => {
            progress += 10;
            if (progress <= 100) {
                onProgress(progress);
            }
            if (progress >= 100) {
                clearInterval(interval);
                 // Simulate a potential error
                if (Math.random() > 0.95) { // 5% chance of failure
                    console.error(`Mock upload failed for ${file.name}!`);
                    reject(new Error(`Failed to upload to cloud.`));
                } else {
                    console.log(`Mock upload successful for ${file.name}!`);
                    resolve();
                }
            }
        }, uploadTime / 10);
    });
};
   