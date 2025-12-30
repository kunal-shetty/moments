"use client"

import { useState, useRef, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { motion, AnimatePresence } from "framer-motion"
import {
  ArrowLeft,
  Phone,
  Video,
  MoreVertical,
  Smile,
  Mic,
  Send,
  ImageIcon,
  Reply,
  X,
  MessageCircle,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useApp } from "@/context/app-context"
import { AvatarWithMood } from "@/components/avatar-with-mood"
import { EmptyState } from "@/components/empty-state"

export default function ChatPage() {
  const { id } = useParams()
  const router = useRouter()
  const { currentUser } = useApp()
  const [newMessage, setNewMessage] = useState("")
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  // TODO: Fetch chat and messages from database
  // const { data: chat } = useSWR(`/api/chats/${id}`, fetcher)
  // const { data: messages } = useSWR(`/api/chats/${id}/messages`, fetcher)
  const chat = null // Will be fetched from database
  const messages: never[] = [] // Will be fetched from database

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages])

  const handleSend = async () => {
    if (!newMessage.trim() || !currentUser) return

    // TODO: Send message to database
    // await fetch(`/api/chats/${id}/messages`, {
    //   method: "POST",
    //   body: JSON.stringify({ content: newMessage, reply_to_id: replyTo }),
    // })

    setNewMessage("")
    setReplyTo(null)
  }

  // Loading state
  if (!chat) {
    return (
      <div className="flex h-[100dvh] flex-col bg-background">
        <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-xl safe-top">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.push("/chats")}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div className="flex flex-1 items-center gap-3">
            <div className="h-10 w-10 animate-pulse rounded-full bg-muted" />
            <div className="space-y-1">
              <div className="h-4 w-24 animate-pulse rounded bg-muted" />
              <div className="h-3 w-16 animate-pulse rounded bg-muted" />
            </div>
          </div>
        </header>

        <div className="flex flex-1 items-center justify-center">
          <EmptyState
            icon={MessageCircle}
            title="Chat not found"
            description="This conversation may have been deleted or you don't have access"
            action={{
              label: "Go back",
              onClick: () => router.push("/chats"),
            }}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-[100dvh] flex-col bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 flex items-center gap-3 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-xl safe-top">
        <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.push("/chats")}>
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <button className="flex flex-1 items-center gap-3">
          <AvatarWithMood src={null} alt="Chat" size="md" />
          <div className="flex flex-col items-start">
            <span className="font-medium">Chat Name</span>
            <span className="text-xs text-muted-foreground">Online</span>
          </div>
        </button>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="rounded-full">
            <Phone className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full">
            <Video className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="rounded-full">
            <MoreVertical className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center">
            <div className="text-center">
              <p className="text-muted-foreground">No messages yet</p>
              <p className="mt-1 text-sm text-muted-foreground">Send a message to start the conversation</p>
            </div>
          </div>
        ) : (
          <AnimatePresence mode="popLayout">{/* Messages will be rendered here */}</AnimatePresence>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Reply Preview */}
      <AnimatePresence>
        {replyTo && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="flex items-center gap-2 border-t border-border bg-muted/50 px-4 py-2"
          >
            <Reply className="h-4 w-4 text-muted-foreground" />
            <div className="flex-1 truncate text-sm text-muted-foreground">Replying to message...</div>
            <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => setReplyTo(null)}>
              <X className="h-4 w-4" />
            </Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Input */}
      <div className="border-t border-border bg-background px-4 py-3 safe-bottom">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="shrink-0 rounded-full">
            <ImageIcon className="h-5 w-5" />
          </Button>
          <div className="relative flex-1">
            <Input
              placeholder="Message..."
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && !e.shiftKey && handleSend()}
              className="h-10 pr-10 text-base"
            />
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 rounded-full"
            >
              <Smile className="h-4 w-4 text-muted-foreground" />
            </Button>
          </div>
          {newMessage.trim() ? (
            <Button size="icon" className="shrink-0 rounded-full" onClick={handleSend}>
              <Send className="h-5 w-5" />
            </Button>
          ) : (
            <Button variant="ghost" size="icon" className="shrink-0 rounded-full">
              <Mic className="h-5 w-5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
