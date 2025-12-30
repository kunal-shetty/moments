"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { formatDistanceToNow } from "date-fns"
import { Reply, MoreHorizontal, Check, CheckCheck } from "lucide-react"
import { AvatarWithMood } from "@/components/avatar-with-mood"
import { Button } from "@/components/ui/button"
import type { Message, User } from "@/context/app-context"
import { cn } from "@/lib/utils"

const quickReactions = ["❤️", "😂", "😮", "😢", "🔥", "👍"]

type MessageBubbleProps = {
  message: Message
  sender?: User
  isOwn: boolean
  showAvatar: boolean
  replyToMessage?: Message | null
  onReaction: (emoji: string) => void
  onReply: () => void
}

export function MessageBubble({
  message,
  sender,
  isOwn,
  showAvatar,
  replyToMessage,
  onReaction,
  onReply,
}: MessageBubbleProps) {
  const [showReactions, setShowReactions] = useState(false)

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className={cn("group mb-1 flex items-end gap-2", isOwn ? "flex-row-reverse" : "flex-row")}
    >
      {!isOwn && (
        <div className="w-8">
          {showAvatar && sender && (
            <AvatarWithMood src={sender.avatar} alt={sender.username} mood={sender.mood} size="sm" />
          )}
        </div>
      )}

      <div className={cn("relative max-w-[75%]", isOwn ? "items-end" : "items-start")}>
        {/* Reply Preview */}
        {replyToMessage && (
          <div
            className={cn(
              "mb-1 rounded-lg bg-muted/50 px-3 py-1.5 text-xs text-muted-foreground",
              isOwn ? "ml-auto" : "",
            )}
          >
            <span className="font-medium">{isOwn ? "You" : sender?.username}</span>:{" "}
            {replyToMessage.content.slice(0, 50)}
            {replyToMessage.content.length > 50 && "..."}
          </div>
        )}

        {/* Message Bubble */}
        <div
          className={cn(
            "relative rounded-2xl px-4 py-2",
            isOwn ? "bg-primary text-primary-foreground" : "bg-muted text-foreground",
          )}
          onDoubleClick={() => setShowReactions(true)}
        >
          <p className="text-sm leading-relaxed">{message.content}</p>
          <div
            className={cn(
              "mt-1 flex items-center gap-1 text-[10px]",
              isOwn ? "justify-end text-primary-foreground/70" : "text-muted-foreground",
            )}
          >
            <span>{formatDistanceToNow(message.createdAt, { addSuffix: false })}</span>
            {isOwn && (message.readBy.length > 1 ? <CheckCheck className="h-3 w-3" /> : <Check className="h-3 w-3" />)}
          </div>

          {/* Reactions */}
          {message.reactions.length > 0 && (
            <div className={cn("absolute -bottom-3 flex gap-0.5", isOwn ? "right-2" : "left-2")}>
              {Array.from(new Set(message.reactions.map((r) => r.emoji))).map((emoji) => (
                <span key={emoji} className="flex h-5 items-center rounded-full bg-background px-1.5 text-xs shadow-sm">
                  {emoji}
                  {message.reactions.filter((r) => r.emoji === emoji).length > 1 && (
                    <span className="ml-0.5 text-[10px] text-muted-foreground">
                      {message.reactions.filter((r) => r.emoji === emoji).length}
                    </span>
                  )}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div
          className={cn(
            "absolute top-1/2 -translate-y-1/2 opacity-0 transition-opacity group-hover:opacity-100",
            isOwn ? "-left-20" : "-right-20",
          )}
        >
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7 rounded-full" onClick={onReply}>
              <Reply className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 rounded-full"
              onClick={() => setShowReactions(!showReactions)}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Reaction Picker */}
        {showReactions && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            className={cn(
              "absolute -top-10 z-10 flex gap-1 rounded-full bg-popover p-1.5 shadow-lg",
              isOwn ? "right-0" : "left-0",
            )}
          >
            {quickReactions.map((emoji) => (
              <button
                key={emoji}
                className="rounded-full p-1.5 transition-transform hover:scale-125 hover:bg-muted"
                onClick={() => {
                  onReaction(emoji)
                  setShowReactions(false)
                }}
              >
                {emoji}
              </button>
            ))}
          </motion.div>
        )}
      </div>

      {isOwn && <div className="w-8" />}
    </motion.div>
  )
}
