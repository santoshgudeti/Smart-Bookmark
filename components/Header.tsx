'use client';

import { LogOut, Bookmark } from 'lucide-react';

interface HeaderProps {
    userEmail: string;
    onSignOut: () => Promise<void>;
}

export default function Header({ userEmail, onSignOut }: HeaderProps) {
    return (
        <header className="glass rounded-xl p-4 mb-6 animate-slide-up">
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                        <Bookmark className="w-5 h-5 text-white" />
                    </div>
                    <div>
                        <h1 className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
                            Smart Bookmark
                        </h1>
                        <p className="text-sm text-gray-400">{userEmail}</p>
                    </div>
                </div>

                <button
                    onClick={onSignOut}
                    className="px-4 py-2 rounded-lg glass-hover flex items-center gap-2 text-sm font-medium"
                >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                </button>
            </div>
        </header>
    );
}
