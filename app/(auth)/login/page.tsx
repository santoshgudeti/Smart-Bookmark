import { createClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import { Chrome } from 'lucide-react';

export default async function LoginPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (user) {
        redirect('/dashboard');
    }

    const signInWithGoogle = async () => {
        'use server';
        const supabase = await createClient();
        const { data, error } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${process.env.NEXT_PUBLIC_SITE_URL}/auth/callback`,
            },
        });

        if (error) {
            console.error('Error signing in:', error);
            return;
        }

        if (data.url) {
            redirect(data.url);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-4">
            <div className="glass rounded-2xl p-8 md:p-12 max-w-md w-full animate-scale-in">
                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 mb-4">
                        <svg
                            className="w-8 h-8 text-white"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
                            />
                        </svg>
                    </div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">
                        Smart Bookmark
                    </h1>
                    <p className="text-gray-400">Save and organize your favorite links</p>
                </div>

                <form action={signInWithGoogle}>
                    <button
                        type="submit"
                        className="w-full glass-hover rounded-xl px-6 py-4 font-semibold flex items-center justify-center gap-3 group"
                    >
                        <Chrome className="w-5 h-5 group-hover:rotate-12 transition-transform" />
                        Continue with Google
                    </button>
                </form>

                <p className="text-center text-sm text-gray-500 mt-6">
                    Your bookmarks are private and secure
                </p>
            </div>
        </div>
    );
}
