# Vibe App - Setup Guide

## Overview

Vibe is a real-time social communication app with features including:
- Magic link authentication (passwordless via Resend)
- Real-time chat with reactions and replies
- BeReal-style moments with in-app camera
- Mood presence system
- Close friends circles
- Memory timeline for chat relationships

## Architecture

```
Frontend: Next.js 16 (App Router)
Database: PostgreSQL (Supabase or Neon)
Auth: Resend (magic links)
Storage: Vercel Blob (for images/media)
Real-time: Supabase Realtime or custom WebSocket
```

## Setup Steps

### 1. Database Setup

1. Create a PostgreSQL database (Supabase or Neon recommended)
2. Run the SQL schema from `docs/DATABASE_SCHEMA.sql`
3. Configure RLS policies based on your auth setup

### 2. Environment Variables

Add these to your Vercel project:

```env
# Database
DATABASE_URL=postgresql://...

# Resend (for magic link emails)
RESEND_API_KEY=re_...

# App URL (for magic link redirects)
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app

# Supabase (if using)
NEXT_PUBLIC_SUPABASE_URL=https://...supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...

# Vercel Blob (for media uploads)
BLOB_READ_WRITE_TOKEN=...
```

### 3. Resend Setup

1. Create account at resend.com
2. Verify your domain for sending emails
3. Create API key and add to env vars
4. Update the "from" email in `/app/api/auth/send-magic-link/route.ts`

### 4. API Routes to Implement

The frontend is ready - you need to implement these API routes:

**Auth:**
- `POST /api/auth/send-magic-link` - Send magic link email (done)
- `GET /api/auth/verify` - Verify magic link token (done)
- `GET /api/auth/session` - Get current session
- `POST /api/auth/logout` - Clear session (done)

**User:**
- `GET /api/user` - Get current user profile
- `PATCH /api/user/profile` - Update profile
- `PATCH /api/user/mood` - Update mood
- `PATCH /api/user/privacy` - Update privacy settings

**Friends:**
- `GET /api/friends` - Get user's friends
- `POST /api/friends/request` - Send friend request
- `PATCH /api/friends/:id/accept` - Accept request
- `PATCH /api/friends/:id/close` - Toggle close friend
- `DELETE /api/friends/:id` - Remove friend

**Chats:**
- `GET /api/chats` - Get user's chats
- `POST /api/chats` - Create new chat
- `GET /api/chats/:id` - Get chat details
- `GET /api/chats/:id/messages` - Get messages (paginated)
- `POST /api/chats/:id/messages` - Send message
- `POST /api/chats/:id/messages/:msgId/reaction` - Add reaction

**Moments:**
- `GET /api/moments` - Get friends' moments
- `POST /api/moments` - Create moment
- `POST /api/moments/:id/view` - Mark as viewed
- `POST /api/moments/:id/reaction` - Add reaction

**Notifications:**
- `GET /api/notifications` - Get notifications
- `PATCH /api/notifications/:id/read` - Mark as read
- `POST /api/notifications/read-all` - Mark all as read

## Key Features to Wire Up

### Real-time Updates
- Use Supabase Realtime or implement WebSocket for:
  - New messages in chats
  - Typing indicators
  - Online/offline status
  - Mood updates from friends
  - New moments notifications

### Media Uploads
- Use Vercel Blob for:
  - Profile avatars
  - Chat images
  - Voice messages
  - Moment photos

### Cron Jobs (Optional)
- Delete expired moments (older than 24h)
- Clean up expired magic links
- Update chat streaks daily

## Type Definitions

All TypeScript types are defined in `/lib/types.ts` and match the database schema.

## Component Structure

```
/app
  /(main)
    /chats          - Chat list and individual chats
    /moments        - Moments feed with in-app camera
    /activity       - Notifications
    /profile        - Profile, settings, friends management
  /login            - Magic link authentication
  /api              - API routes

/components
  /ui               - shadcn/ui components
  avatar-with-mood.tsx
  bottom-nav.tsx
  chat-list-item.tsx
  empty-state.tsx
  in-app-camera.tsx
  mood-indicator.tsx
  mood-selector.tsx

/context
  app-context.tsx   - Global state management

/lib
  auth.ts           - Session management utilities
  types.ts          - TypeScript type definitions
  utils.ts          - Utility functions
```

## Security Checklist

- [ ] Enable RLS on all database tables
- [ ] Validate all user inputs server-side
- [ ] Rate limit authentication endpoints
- [ ] Sanitize user-generated content
- [ ] Use HTTP-only cookies for sessions
- [ ] Validate file uploads (type, size)
- [ ] Implement CSRF protection
