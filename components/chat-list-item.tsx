"use client"

import { formatDistanceToNow } from "date-fns"
import { AvatarWithMood } from "@/components/avatar-with-mood"
import type { MoodType } from "@/lib/types"
import { cn } from "@/lib/utils"
import { Users, Mic, ImageIcon } from "lucide-react"

type ChatListItemProps = {
  id: string
  name: string
  avatar?: string | null
  mood?: MoodType
  isGroup?: boolean
  lastMessage?: {
    content: string | null
    type: "text" | "image" | "voice" | "video"
    created_at: string
  }
  isUnread?: boolean
  onClick: () => void
}

export function ChatListItem({ name, avatar, mood, isGroup, lastMessage, isUnread, onClick }: ChatListItemProps) {
  const getMessagePreview = () => {
    if (!lastMessage) return "No messages yet"
    if (lastMessage.type === "voice") return "Voice message"
    if (lastMessage.type === "image") return "Photo"
    if (lastMessage.type === "video") return "Video"
    return lastMessage.content || "..."
  }

  const getTimeAgo = () => {
    if (!lastMessage?.created_at) return ""
    return formatDistanceToNow(new Date(lastMessage.created_at), { addSuffix: false })
  }

  return (
    <button
      onClick={onClick}
      className={cn(
        "flex w-full items-center gap-3 px-4 py-3 transition-colors hover:bg-muted/50 active:bg-muted",
        isUnread && "bg-primary/5",
      )}
    >
      {isGroup ? (
        <div className="relative flex h-12 w-12 items-center justify-center rounded-full bg-muted">
          <Users className="h-6 w-6 text-muted-foreground" />
        </div>
      ) : (
        <AvatarWithMood src={avatar} alt={name} mood={mood} size="lg" />
      )}

      <div className="flex flex-1 flex-col items-start overflow-hidden">
        <div className="flex w-full items-center justify-between">
          <span className={cn("font-medium", isUnread && "text-foreground")}>{name}</span>
          <span className="text-xs text-muted-foreground">{getTimeAgo()}</span>
        </div>
        <div className="flex w-full items-center gap-1">
          {lastMessage?.type === "voice" && <Mic className="h-3 w-3 text-muted-foreground" />}
          {lastMessage?.type === "image" && <ImageIcon className="h-3 w-3 text-muted-foreground" />}
          <p className={cn("truncate text-sm", isUnread ? "font-medium text-foreground" : "text-muted-foreground")}>
            {getMessagePreview()}
          </p>
        </div>
      </div>

      {isUnread && <div className="h-2.5 w-2.5 rounded-full bg-primary" />}
    </button>
  )
}
