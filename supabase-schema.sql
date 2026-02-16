-- Create bookmarks table
create table bookmarks (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references auth.users(id) on delete cascade not null default auth.uid(),
    url text not null,
    title text not null,
    created_at timestamp with time zone default timezone('utc'::text, now()) not null
);
-- Enable Row Level Security
alter table bookmarks enable row level security;
-- Create policies for RLS
create policy "Users can view their own bookmarks" on bookmarks for
select using (auth.uid() = user_id);
create policy "Users can insert their own bookmarks" on bookmarks for
insert with check (auth.uid() = user_id);
create policy "Users can delete their own bookmarks" on bookmarks for delete using (auth.uid() = user_id);
create policy "Users can update their own bookmarks" on bookmarks for
update using (auth.uid() = user_id);
-- Enable Realtime for bookmarks table
alter publication supabase_realtime
add table bookmarks;
-- Create index for faster queries
create index bookmarks_user_id_idx on bookmarks(user_id);
create index bookmarks_created_at_idx on bookmarks(created_at desc);