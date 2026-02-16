'use client';

import { useEffect, useState, useCallback } from 'react';
import { createBrowserSupabaseClient } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import type { Bookmark } from '@/types/database';
import Header from '@/components/Header';
import AddBookmarkForm from '@/components/AddBookmarkForm';
import BookmarkCard from '@/components/BookmarkCard';
import { Loader2, BookmarkX } from 'lucide-react';

interface DashboardPageProps {
    initialBookmarks: Bookmark[];
    userEmail: string;
}

export default function DashboardPage({ initialBookmarks, userEmail }: DashboardPageProps) {
    const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const supabase = createBrowserSupabaseClient();

    // Real-time subscription
    useEffect(() => {
        const channel = supabase
            .channel('bookmarks-changes')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'bookmarks',
                },
                (payload) => {
                    if (payload.eventType === 'INSERT') {
                        setBookmarks((current) => {
                            // Remove any temporary optimistic bookmarks first
                            const withoutTemp = current.filter((b) => !b.id.startsWith('temp-'));
                            // Add the new real bookmark
                            return [payload.new as Bookmark, ...withoutTemp];
                        });
                    } else if (payload.eventType === 'DELETE') {
                        setBookmarks((current) =>
                            current.filter((bookmark) => bookmark.id !== payload.old.id)
                        );
                    } else if (payload.eventType === 'UPDATE') {
                        setBookmarks((current) =>
                            current.map((bookmark) =>
                                bookmark.id === payload.new.id ? (payload.new as Bookmark) : bookmark
                            )
                        );
                    }
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [supabase]);

    const handleAddBookmark = useCallback(async (url: string, title: string) => {
        // Optimistic update
        const tempId = `temp-${Date.now()}`;
        const optimisticBookmark: Bookmark = {
            id: tempId,
            url,
            title,
            user_id: '',
            created_at: new Date().toISOString(),
        };

        setBookmarks((current) => [optimisticBookmark, ...current]);

        try {
            const { error } = await supabase.from('bookmarks').insert({ url, title });

            if (error) throw error;
        } catch (error) {
            // Revert optimistic update on error
            setBookmarks((current) => current.filter((b) => b.id !== tempId));
            throw error;
        }
    }, [supabase]);

    const handleDeleteBookmark = useCallback(async (id: string) => {
        // Optimistic update
        const previousBookmarks = bookmarks;
        setBookmarks((current) => current.filter((bookmark) => bookmark.id !== id));

        try {
            const { error } = await supabase.from('bookmarks').delete().eq('id', id);

            if (error) throw error;
        } catch (error) {
            // Revert optimistic update on error
            setBookmarks(previousBookmarks);
            throw error;
        }
    }, [bookmarks, supabase]);

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        router.push('/login');
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4 md:p-8">
            <div className="max-w-4xl mx-auto">
                <Header userEmail={userEmail} onSignOut={handleSignOut} />

                <div className="mb-6">
                    <AddBookmarkForm onAdd={handleAddBookmark} />
                </div>

                <div className="space-y-4">
                    <h2 className="text-2xl font-bold mb-4">
                        Your Bookmarks
                        <span className="text-sm font-normal text-gray-400 ml-3">
                            ({bookmarks.length})
                        </span>
                    </h2>

                    {isLoading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
                        </div>
                    ) : bookmarks.length === 0 ? (
                        <div className="glass rounded-xl p-12 text-center animate-fade-in">
                            <BookmarkX className="w-16 h-16 mx-auto mb-4 text-gray-600" />
                            <h3 className="text-xl font-semibold mb-2 text-gray-400">
                                No bookmarks yet
                            </h3>
                            <p className="text-gray-500">
                                Add your first bookmark using the form above
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {bookmarks.map((bookmark) => (
                                <BookmarkCard
                                    key={bookmark.id}
                                    bookmark={bookmark}
                                    onDelete={handleDeleteBookmark}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
