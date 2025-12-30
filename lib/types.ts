export type MoodType = "chill" | "productive" | "happy" | "overthinking" | "low" | null

export interface User {
  id: string
  email: string
  username: string
  display_name: string
  avatar_url: string | null
  bio: string | null
  mood: MoodType
  mood_updated_at: string | null
  last_seen: string
  is_online: boolean
  created_at: string
}

export interface Chat {
  id: string
  is_group: boolean
  name: string | null
  avatar_url: string | null
  created_at: string
  updated_at: string
}

export interface ChatParticipant {
  id: string
  chat_id: string
  user_id: string
  role: "admin" | "member"
  joined_at: string
  is_close_friend: boolean
}

export interface Message {
  id: string
  chat_id: string
  sender_id: string
  content: string | null
  message_type: "text" | "image" | "voice" | "video"
  media_url: string | null
  reply_to_id: string | null
  is_read: boolean
  created_at: string
}

export interface MessageReaction {
  id: string
  message_id: string
  user_id: string
  emoji: string
  created_at: string
}

export interface Moment {
  id: string
  user_id: string
  image_url: string
  caption: string | null
  visibility: "public" | "friends" | "close"
  expires_at: string
  created_at: string
}

export interface MomentView {
  id: string
  moment_id: string
  viewer_id: string
  viewed_at: string
}

export interface MomentReaction {
  id: string
  moment_id: string
  user_id: string
  emoji: string
  created_at: string
}

export interface Friendship {
  id: string
  user_id: string
  friend_id: string
  status: "pending" | "accepted" | "blocked"
  is_close_friend: boolean
  created_at: string
}

export interface Notification {
  id: string
  user_id: string
  type: "message" | "friend_request" | "moment_reaction" | "mood_update"
  title: string
  body: string
  data: Record<string, unknown> | null
  is_read: boolean
  created_at: string
}

export interface Memory {
  id: string
  chat_id: string
  first_message_at: string
  total_messages: number
  longest_streak: number
  shared_moments: number
}
