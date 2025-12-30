-- ============================================
-- VIBE APP - DATABASE SCHEMA
-- ============================================
-- This schema is designed for PostgreSQL (Supabase/Neon)
-- Run this file to create all necessary tables
-- ============================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- 1. USERS TABLE
-- ============================================
-- Core user profiles and authentication
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(50) UNIQUE NOT NULL,
    display_name VARCHAR(100),
    avatar_url TEXT,
    bio VARCHAR(150),
    mood VARCHAR(20) CHECK (mood IN ('chill', 'productive', 'happy', 'overthinking', 'low')),
    mood_updated_at TIMESTAMPTZ,
    privacy_level VARCHAR(20) DEFAULT 'friends' CHECK (privacy_level IN ('public', 'friends', 'close')),
    last_seen TIMESTAMPTZ DEFAULT NOW(),
    is_online BOOLEAN DEFAULT FALSE,
    push_token TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for fast username/email lookups
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_users_is_online ON users(is_online);

-- ============================================
-- 2. MAGIC LINKS TABLE
-- ============================================
-- For passwordless authentication via Resend
CREATE TABLE magic_links (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) NOT NULL,
    token VARCHAR(255) UNIQUE NOT NULL,
    expires_at TIMESTAMPTZ NOT NULL,
    used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for token lookups
CREATE INDEX idx_magic_links_token ON magic_links(token);
CREATE INDEX idx_magic_links_email ON magic_links(email);

-- ============================================
-- 3. SESSIONS TABLE
-- ============================================
-- User session management
CREATE TABLE sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    token VARCHAR(255) UNIQUE NOT NULL,
    user_agent TEXT,
    ip_address VARCHAR(45),
    expires_at TIMESTAMPTZ NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for token lookups
CREATE INDEX idx_sessions_token ON sessions(token);
CREATE INDEX idx_sessions_user_id ON sessions(user_id);

-- ============================================
-- 4. FRIENDSHIPS TABLE
-- ============================================
-- User relationships and close friends
CREATE TABLE friendships (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    friend_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'blocked')),
    is_close_friend BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(user_id, friend_id)
);

-- Indexes for relationship queries
CREATE INDEX idx_friendships_user_id ON friendships(user_id);
CREATE INDEX idx_friendships_friend_id ON friendships(friend_id);
CREATE INDEX idx_friendships_status ON friendships(status);

-- ============================================
-- 5. CHATS TABLE
-- ============================================
-- Direct messages and group chats
CREATE TABLE chats (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    is_group BOOLEAN DEFAULT FALSE,
    name VARCHAR(100), -- For group chats
    avatar_url TEXT,   -- For group chats
    created_by UUID REFERENCES users(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 6. CHAT PARTICIPANTS TABLE
-- ============================================
-- Members of each chat
CREATE TABLE chat_participants (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    chat_id UUID NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role VARCHAR(20) DEFAULT 'member' CHECK (role IN ('admin', 'member')),
    nickname VARCHAR(50),
    is_muted BOOLEAN DEFAULT FALSE,
    last_read_at TIMESTAMPTZ,
    joined_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(chat_id, user_id)
);

-- Indexes for chat queries
CREATE INDEX idx_chat_participants_chat_id ON chat_participants(chat_id);
CREATE INDEX idx_chat_participants_user_id ON chat_participants(user_id);

-- ============================================
-- 7. MESSAGES TABLE
-- ============================================
-- All chat messages
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    chat_id UUID NOT NULL REFERENCES chats(id) ON DELETE CASCADE,
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT,
    message_type VARCHAR(20) DEFAULT 'text' CHECK (message_type IN ('text', 'image', 'voice', 'video')),
    media_url TEXT,
    media_duration INTEGER, -- For voice/video in seconds
    reply_to_id UUID REFERENCES messages(id) ON DELETE SET NULL,
    is_edited BOOLEAN DEFAULT FALSE,
    edited_at TIMESTAMPTZ,
    deleted_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for message queries
CREATE INDEX idx_messages_chat_id ON messages(chat_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_created_at ON messages(chat_id, created_at DESC);

-- ============================================
-- 8. MESSAGE REACTIONS TABLE
-- ============================================
-- Emoji reactions on messages
CREATE TABLE message_reactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    emoji VARCHAR(10) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(message_id, user_id, emoji)
);

-- Index for reaction queries
CREATE INDEX idx_message_reactions_message_id ON message_reactions(message_id);

-- ============================================
-- 9. MESSAGE READ RECEIPTS TABLE
-- ============================================
-- Track who has read each message
CREATE TABLE message_read_receipts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    read_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(message_id, user_id)
);

-- Index for read receipt queries
CREATE INDEX idx_message_read_receipts_message_id ON message_read_receipts(message_id);

-- ============================================
-- 10. MOMENTS TABLE
-- ============================================
-- BeReal-style ephemeral posts
CREATE TABLE moments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    image_url TEXT NOT NULL,
    caption VARCHAR(500),
    visibility VARCHAR(20) DEFAULT 'friends' CHECK (visibility IN ('public', 'friends', 'close')),
    location_name VARCHAR(100),
    location_lat DECIMAL(10, 8),
    location_lng DECIMAL(11, 8),
    expires_at TIMESTAMPTZ NOT NULL, -- 24 hours from creation
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for moment queries
CREATE INDEX idx_moments_user_id ON moments(user_id);
CREATE INDEX idx_moments_expires_at ON moments(expires_at);
CREATE INDEX idx_moments_created_at ON moments(created_at DESC);

-- ============================================
-- 11. MOMENT VIEWS TABLE
-- ============================================
-- Track who viewed each moment
CREATE TABLE moment_views (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    moment_id UUID NOT NULL REFERENCES moments(id) ON DELETE CASCADE,
    viewer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    viewed_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(moment_id, viewer_id)
);

-- Index for view queries
CREATE INDEX idx_moment_views_moment_id ON moment_views(moment_id);

-- ============================================
-- 12. MOMENT REACTIONS TABLE
-- ============================================
-- Reactions on moments
CREATE TABLE moment_reactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    moment_id UUID NOT NULL REFERENCES moments(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    emoji VARCHAR(10) NOT NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(moment_id, user_id)
);

-- Index for reaction queries
CREATE INDEX idx_moment_reactions_moment_id ON moment_reactions(moment_id);

-- ============================================
-- 13. NOTIFICATIONS TABLE
-- ============================================
-- All user notifications
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(30) NOT NULL CHECK (type IN ('message', 'friend_request', 'moment_reaction', 'mood_update', 'moment_view')),
    title VARCHAR(100) NOT NULL,
    body TEXT,
    data JSONB, -- Additional context data
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for notification queries
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(user_id, is_read);
CREATE INDEX idx_notifications_created_at ON notifications(user_id, created_at DESC);

-- ============================================
-- 14. CHAT MEMORIES TABLE
-- ============================================
-- Statistics and memories for each chat relationship
CREATE TABLE chat_memories (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    chat_id UUID NOT NULL REFERENCES chats(id) ON DELETE CASCADE UNIQUE,
    first_message_at TIMESTAMPTZ,
    total_messages INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    current_streak INTEGER DEFAULT 0,
    last_streak_date DATE,
    shared_moments INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 15. USER SETTINGS TABLE
-- ============================================
-- User preferences and settings
CREATE TABLE user_settings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
    theme VARCHAR(20) DEFAULT 'system' CHECK (theme IN ('light', 'dark', 'system')),
    notification_messages BOOLEAN DEFAULT TRUE,
    notification_moments BOOLEAN DEFAULT TRUE,
    notification_friend_requests BOOLEAN DEFAULT TRUE,
    notification_mood_updates BOOLEAN DEFAULT TRUE,
    notification_sound BOOLEAN DEFAULT TRUE,
    notification_vibration BOOLEAN DEFAULT TRUE,
    read_receipts BOOLEAN DEFAULT TRUE,
    online_status BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- HELPER FUNCTIONS
-- ============================================

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_friendships_updated_at BEFORE UPDATE ON friendships
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chats_updated_at BEFORE UPDATE ON chats
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_chat_memories_updated_at BEFORE UPDATE ON chat_memories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_settings_updated_at BEFORE UPDATE ON user_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================
-- Enable RLS on all tables
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE magic_links ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE chats ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE message_read_receipts ENABLE ROW LEVEL SECURITY;
ALTER TABLE moments ENABLE ROW LEVEL SECURITY;
ALTER TABLE moment_views ENABLE ROW LEVEL SECURITY;
ALTER TABLE moment_reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE chat_memories ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

-- NOTE: You'll need to create RLS policies based on your auth setup.
-- Example policies (adjust based on your Supabase auth):

-- Users can view public profiles and their own
-- CREATE POLICY "Public profiles are viewable by everyone" ON users
--     FOR SELECT USING (privacy_level = 'public' OR id = auth.uid());

-- Users can update their own profile
-- CREATE POLICY "Users can update own profile" ON users
--     FOR UPDATE USING (id = auth.uid());

-- Users can view their own friendships
-- CREATE POLICY "Users can view own friendships" ON friendships
--     FOR SELECT USING (user_id = auth.uid() OR friend_id = auth.uid());

-- Participants can view chat messages
-- CREATE POLICY "Chat participants can view messages" ON messages
--     FOR SELECT USING (
--         chat_id IN (
--             SELECT chat_id FROM chat_participants WHERE user_id = auth.uid()
--         )
--     );

-- ============================================
-- SAMPLE QUERIES FOR REFERENCE
-- ============================================

-- Get user's friends with profiles
-- SELECT u.* FROM users u
-- INNER JOIN friendships f ON f.friend_id = u.id
-- WHERE f.user_id = $1 AND f.status = 'accepted';

-- Get user's chats with last message
-- SELECT c.*, m.content as last_message, m.created_at as last_message_at
-- FROM chats c
-- INNER JOIN chat_participants cp ON cp.chat_id = c.id
-- LEFT JOIN LATERAL (
--     SELECT content, created_at FROM messages
--     WHERE chat_id = c.id ORDER BY created_at DESC LIMIT 1
-- ) m ON true
-- WHERE cp.user_id = $1
-- ORDER BY m.created_at DESC NULLS LAST;

-- Get active moments from friends
-- SELECT m.*, u.username, u.avatar_url, u.mood
-- FROM moments m
-- INNER JOIN users u ON u.id = m.user_id
-- INNER JOIN friendships f ON f.friend_id = m.user_id
-- WHERE f.user_id = $1 
--   AND f.status = 'accepted'
--   AND m.expires_at > NOW()
--   AND (m.visibility = 'friends' OR (m.visibility = 'close' AND f.is_close_friend = true))
-- ORDER BY m.created_at DESC;
