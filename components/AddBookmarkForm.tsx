'use client';

import { useState } from 'react';
import { Plus, Loader2 } from 'lucide-react';

interface AddBookmarkFormProps {
    onAdd: (url: string, title: string) => Promise<void>;
}

export default function AddBookmarkForm({ onAdd }: AddBookmarkFormProps) {
    const [url, setUrl] = useState('');
    const [title, setTitle] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!url.trim() || !title.trim()) return;

        setIsLoading(true);
        try {
            await onAdd(url.trim(), title.trim());
            setUrl('');
            setTitle('');
        } catch (error) {
            console.error('Error adding bookmark:', error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="glass rounded-xl p-6 animate-slide-up">
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                <Plus className="w-5 h-5" />
                Add New Bookmark
            </h2>

            <div className="space-y-4">
                <div>
                    <label htmlFor="url" className="block text-sm font-medium text-gray-300 mb-2">
                        URL
                    </label>
                    <input
                        id="url"
                        type="url"
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        placeholder="https://example.com"
                        required
                        disabled={isLoading}
                        className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all disabled:opacity-50"
                    />
                </div>

                <div>
                    <label htmlFor="title" className="block text-sm font-medium text-gray-300 mb-2">
                        Title
                    </label>
                    <input
                        id="title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder="My Awesome Website"
                        required
                        disabled={isLoading}
                        className="w-full px-4 py-3 rounded-lg bg-white/5 border border-white/10 focus:border-purple-500 focus:ring-2 focus:ring-purple-500/20 outline-none transition-all disabled:opacity-50"
                    />
                </div>

                <button
                    type="submit"
                    disabled={isLoading || !url.trim() || !title.trim()}
                    className="w-full px-6 py-3 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                    {isLoading ? (
                        <>
                            <Loader2 className="w-4 h-4 animate-spin" />
                            Adding...
                        </>
                    ) : (
                        <>
                            <Plus className="w-4 h-4" />
                            Add Bookmark
                        </>
                    )}
                </button>
            </div>
        </form>
    );
}
