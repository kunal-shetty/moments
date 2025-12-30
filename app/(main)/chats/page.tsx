"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Search, Plus, MoreHorizontal, MessageCircle } from "lucide-react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { useApp } from "@/context/app-context"
import { AvatarWithMood } from "@/components/avatar-with-mood"
import { MoodSelector } from "@/components/mood-selector"
import { EmptyState } from "@/components/empty-state"
import { useRouter } from "next/navigation"

export default function ChatsPage() {
  const [searchQuery, setSearchQuery] = useState("")
  const [showMoodSelector, setShowMoodSelector] = useState(false)
  const { currentUser } = useApp()
  const router = useRouter()

  // TODO: Fetch chats from database
  // const { data: chats } = useSWR("/api/chats", fetcher)
  const chats: never[] = [] // Empty - will be populated from database

  return (
    <div className="flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-xl safe-top">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button onClick={() => setShowMoodSelector(true)} className="active:scale-95 transition-transform">
              <AvatarWithMood
                src={currentUser?.avatar_url}
                alt={currentUser?.display_name || "You"}
                mood={currentUser?.mood}
                size="md"
              />
            </button>
            <div>
              <h1 className="text-xl font-semibold">Chats</h1>
              <p className="text-xs text-muted-foreground">
                {chats.length} {chats.length === 1 ? "conversation" : "conversations"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" className="rounded-full">
              <MoreHorizontal className="h-5 w-5" />
            </Button>
            <Button size="icon" className="rounded-full">
              <Plus className="h-5 w-5" />
            </Button>
          </div>
        </div>

        {/* Search */}
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-10 pl-10 text-base"
          />
        </div>
      </header>

      {/* Chat List */}
      <div className="flex-1">
        {chats.length === 0 ? (
          <EmptyState
            icon={MessageCircle}
            title="No conversations yet"
            description="Start chatting with friends to see your conversations here"
            action={{
              label: "Start a chat",
              onClick: () => {
                // TODO: Open new chat modal
              },
            }}
          />
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Chat items will be rendered here from database */}
          </motion.div>
        )}
      </div>

      <MoodSelector isOpen={showMoodSelector} onClose={() => setShowMoodSelector(false)} />
    </div>
  )
}
