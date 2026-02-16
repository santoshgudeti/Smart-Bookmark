Smart Bookmark App 
Overview

This project is a real-time bookmark manager built using Next.js 15 and Supabase. The goal was to create a simple, private, and responsive application where users can sign in with Google and manage their personal bookmarks.

Each user can:

Sign in using Google OAuth

Add bookmarks (URL + title)

Delete bookmarks

See changes reflected instantly across multiple tabs

Access only their own bookmarks (enforced using Row Level Security)

The application is fully responsive and deployed-ready for Vercel.

Features

Google Authentication (OAuth only)
No email/password login. Authentication is handled through Supabase with Google OAuth.

Private Bookmarks per User
Each user can only view and manage their own bookmarks using Supabase Row Level Security policies.

Real-time Synchronization
If two browser tabs are open, adding or deleting a bookmark in one tab updates the other instantly.

Optimistic UI Updates
Bookmarks appear immediately after being added, providing a smooth user experience.

Modern UI
Built with Tailwind CSS using a clean gradient and glass-style layout.

Responsive Design
Tested on desktop and mobile devices.

Tech Stack

Next.js 15 (App Router)

TypeScript

Supabase (Auth + PostgreSQL + Realtime)

Tailwind CSS

Database Design

Table: bookmarks

| Column     | Type      | Description               |
| ---------- | --------- | ------------------------- |
| id         | uuid      | Primary key               |
| user_id    | uuid      | References auth.users     |
| title      | text      | Bookmark title            |
| url        | text      | Bookmark URL              |
| created_at | timestamp | Default current timestamp |


Row Level Security (RLS) is enabled to ensure users can only:

Insert their own bookmarks

View their own bookmarks

Delete their own bookmarks

To simplify inserts, the user_id column uses:

default auth.uid()


This ensures Supabase automatically assigns the authenticated user's ID.

Development Challenges & Solutions
1. Duplicate Bookmarks Appearing

When implementing optimistic UI updates together with Supabase real-time listeners, bookmarks were appearing twice.

What was happening:

The optimistic update added the bookmark instantly.

Supabase emitted a real-time insert event.

The event handler added the same bookmark again.

Solution:

Before adding the real-time payload, temporary optimistic entries were filtered out.

const withoutTemp = current.filter((b) => !b.id.startsWith('temp-'));
return [payload.new as Bookmark, ...withoutTemp];


This ensured only one copy remained.

2. Bookmarks Not Saving (RLS Issue)

Initially, inserts were failing silently.

Cause:
The user_id column was required, but it wasn’t being explicitly set in the insert query. Because RLS checks ownership, the insert was rejected.

Fix:
Added:

default auth.uid()


Now Supabase automatically assigns the authenticated user’s ID.

3. Next.js 15 Metadata Changes

Next.js 15 changed how themeColor is configured.

Previously:

export const metadata = {
  themeColor: '#a855f7'
}


In Next.js 15:

export const metadata = { ... };
export const viewport = { themeColor: '#a855f7' };


Separating it resolved the warning.

4. OAuth Callback Issues

At one point, authentication succeeded but no session was created.

Cause:
A typo in the .env.local file.

Fix:
Corrected the environment variable and verified redirect URIs in both:

Google Cloud Console

Supabase Authentication settings

What I Learned

Optimistic UI must be carefully coordinated with real-time subscriptions.

Supabase RLS is powerful but requires correct schema defaults.

Small environment variable mistakes can completely break OAuth flows.

Next.js 15 introduces subtle changes that require reviewing updated documentation.

Setup Instructions
1. Install Dependencies
npm install

2. Supabase Setup

Create a project at https://supabase.com

Run the provided SQL schema in the SQL Editor

Enable Google OAuth in Authentication → Providers

Copy your Project URL and anon/public key

3. Environment Variables

Create .env.local:

NEXT_PUBLIC_SUPABASE_URL=your_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_anon_key

4. Google OAuth Setup

Create OAuth credentials in Google Cloud Console

Add redirect URI:

https://your-project-id.supabase.co/auth/v1/callback


Add credentials in Supabase → Authentication → Providers → Google

5. Run the App
npm run dev


Visit:

http://localhost:3000

Deployment (Vercel)

Push repository to GitHub

Import project in Vercel

Add environment variables

Update Google OAuth authorized origins and redirect URIs with the Vercel domain

Deploy

Project Structure
app/
├── (auth)/login/
├── auth/callback/
├── dashboard/
├── icon.svg
└── layout.tsx

components/
├── AddBookmarkForm.tsx
├── BookmarkCard.tsx
└── Header.tsx

lib/
├── supabase.ts
└── supabase-server.ts

middleware.ts

Future Improvements

If extended further, I would add:

Search functionality

Bookmark tagging

Folders or collections

Import/export support

Pagination for large bookmark lists

Final Notes

This project focuses on correctness, security, and real-time behavior rather than feature complexity. The main emphasis was implementing proper authentication, enforcing per-user data privacy using RLS, and handling real-time synchronization cleanly.

The application is production-ready and deployable on Vercel.