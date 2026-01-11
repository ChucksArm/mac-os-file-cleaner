
import React from 'react';
import { CloudUser } from '../types';
import { LogInIcon, LogOutIcon } from './icons/Icons';

interface HeaderProps {
    user: CloudUser | null;
    onLogin: () => void;
    onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, onLogin, onLogout }) => {
    return (
        <header className="bg-pastel-panel border-b border-pastel-border p-3 shadow-sm">
            <div className="container mx-auto flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-pastel-blue">
                        <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm-1-13h2v6h-2zm0 8h2v2h-2z" fill="currentColor"/>
                    </svg>
                    <h1 className="text-xl font-semibold text-pastel-text-primary">macOS File Cleaner</h1>
                </div>
                <div>
                    {user ? (
                        <div className="flex items-center gap-3">
                            <img src={user.avatarUrl} alt="user avatar" className="w-8 h-8 rounded-full" />
                            <span className="text-pastel-text-secondary hidden sm:inline">{user.name}</span>
                            <button onClick={onLogout} className="p-2 rounded-md hover:bg-pastel-border transition-colors">
                                <LogOutIcon className="w-5 h-5 text-pastel-red" />
                            </button>
                        </div>
                    ) : (
                        <button 
                            onClick={onLogin} 
                            className="flex items-center gap-2 px-4 py-2 bg-pastel-blue text-white rounded-lg font-semibold hover:opacity-90 transition-opacity"
                        >
                            <LogInIcon className="w-5 h-5" />
                            <span>Login to Cloud</span>
                        </button>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
   