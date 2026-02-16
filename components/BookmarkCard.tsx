'use client';

import { useState } from 'react';
import { ExternalLink, Trash2, Loader2 } from 'lucide-react';
import type { Bookmark } from '@/types/database';

interface BookmarkCardProps {
    bookmark: Bookmark;
    onDelete: (id: string) => Promise<void>;
}

export default function BookmarkCard({ bookmark, onDelete }: BookmarkCardProps) {
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDelete = async () => {
        setIsDeleting(true);
        try {
            await onDelete(bookmark.id);
        } catch (error) {
            console.error('Error deleting bookmark:', error);
            setIsDeleting(false);
        }
    };

    const getFaviconUrl = (url: string) => {
        try {
            const domain = new URL(url).hostname;
            return `https://www.google.com/s2/favicons?domain=${domain}&sz=64`;
        } catch {
            return null;
        }
    };

    const faviconUrl = getFaviconUrl(bookmark.url);

    return (
        <div className="glass glass-hover rounded-xl p-5 animate-scale-in group">
            <div className="flex items-start gap-4">
                {faviconUrl && (
                    <div className="flex-shrink-0 w-12 h-12 rounded-lg bg-white/5 flex items-center justify-center overflow-hidden">
                        <img
                            src={faviconUrl}
                            alt=""
                            className="w-8 h-8"
                            onError={(e) => {
                                e.currentTarget.style.display = 'none';
                            }}
                        />
                    </div>
                )}

                <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-lg mb-1 truncate group-hover:text-purple-400 transition-colors">
                        {bookmark.title}
                    </h3>
                    <a
                        href={bookmark.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm text-gray-400 hover:text-purple-400 transition-colors flex items-center gap-1 truncate"
                    >
                        <span className="truncate">{bookmark.url}</span>
                        <ExternalLink className="w-3 h-3 flex-shrink-0" />
                    </a>
                    <p className="text-xs text-gray-500 mt-2">
                        {new Date(bookmark.created_at).toLocaleDateString('en-US', {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                        })}
                    </p>
                </div>

                <button
                    onClick={handleDelete}
                    disabled={isDeleting}
                    className="flex-shrink-0 p-2 rounded-lg hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-all disabled:opacity-50"
                    aria-label="Delete bookmark"
                >
                    {isDeleting ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                    ) : (
                        <Trash2 className="w-5 h-5" />
                    )}
                </button>
            </div>
        </div>
    );
}
