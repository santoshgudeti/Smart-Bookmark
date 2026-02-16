import { createClient } from '@/lib/supabase-server';
import { redirect } from 'next/navigation';
import DashboardPage from './DashboardPage';

export default async function Dashboard() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // Fetch bookmarks
    const { data: bookmarks, error } = await supabase
        .from('bookmarks')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error fetching bookmarks:', error);
    }

    return (
        <DashboardPage
            initialBookmarks={bookmarks || []}
            userEmail={user.email ?? 'User'}
        />
    );
}
