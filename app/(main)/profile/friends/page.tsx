"use client"

import { useState, Suspense } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, Search, Star, UserMinus, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { AvatarWithMood } from "@/components/avatar-with-mood"
import { EmptyState } from "@/components/empty-state"
import { cn } from "@/lib/utils"
import type { Friendship, User } from "@/lib/types"

function FriendsContent() {
  const router = useRouter()
  const [searchQuery, setSearchQuery] = useState("")
  const [filter, setFilter] = useState<"all" | "close">("all")

  // TODO: Fetch friends from database
  // const { data: friends } = useSWR("/api/friends", fetcher)
  const friends: (Friendship & { user: User })[] = [] // Empty - will be populated from database

  const filteredFriends = friends.filter((f) => {
    const matchesSearch = f.user?.username.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesFilter = filter === "all" || f.is_close_friend
    return matchesSearch && matchesFilter
  })

  const toggleCloseCircle = async (friendId: string) => {
    // TODO: Update friendship in database
    // await fetch(`/api/friends/${friendId}/close`, { method: "PATCH" })
  }

  const removeFriend = async (friendId: string) => {
    // TODO: Remove friendship in database
    // await fetch(`/api/friends/${friendId}`, { method: "DELETE" })
  }

  return (
    <div className="flex min-h-[100dvh] flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-xl safe-top">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-semibold">Friends</h1>
            <p className="text-xs text-muted-foreground">{friends.length} friends</p>
          </div>
        </div>

        {/* Search */}
        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search friends..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="h-10 pl-10 text-base"
          />
        </div>

        {/* Filter tabs */}
        <div className="mt-4 flex gap-2">
          {(["all", "close"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                filter === f
                  ? "bg-primary text-primary-foreground"
                  : "bg-muted text-muted-foreground hover:bg-muted/80",
              )}
            >
              {f === "all" ? "All Friends" : "Close Circle"}
            </button>
          ))}
        </div>
      </header>

      {/* Friends List */}
      <div className="flex-1 px-4 py-4">
        {friends.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No friends yet"
            description="Add friends to see them here and share moments with each other"
            action={{
              label: "Find Friends",
              onClick: () => {
                // TODO: Open find friends modal
              },
            }}
          />
        ) : filteredFriends.length === 0 ? (
          <EmptyState icon={Search} title="No matches" description="Try a different search or filter" />
        ) : (
          <div className="space-y-2">
            {filteredFriends.map((friend, index) => (
              <motion.div
                key={friend.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-muted/50 active:bg-muted"
              >
                <AvatarWithMood
                  src={friend.user?.avatar_url}
                  alt={friend.user?.username || ""}
                  mood={friend.user?.mood}
                  size="md"
                />
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{friend.user?.display_name || friend.user?.username}</p>
                  <p className="text-xs text-muted-foreground truncate">
                    {friend.user?.bio || "@" + friend.user?.username}
                  </p>
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className={cn(
                      "h-8 w-8 rounded-full",
                      friend.is_close_friend && "text-amber-500 hover:text-amber-600",
                    )}
                    onClick={() => toggleCloseCircle(friend.friend_id)}
                  >
                    <Star className={cn("h-4 w-4", friend.is_close_friend && "fill-current")} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 rounded-full text-destructive hover:text-destructive"
                    onClick={() => removeFriend(friend.friend_id)}
                  >
                    <UserMinus className="h-4 w-4" />
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default function FriendsPage() {
  return (
    <Suspense fallback={null}>
      <FriendsContent />
    </Suspense>
  )
}
