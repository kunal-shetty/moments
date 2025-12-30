"use client"

import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, Star, Info, Users } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useApp } from "@/context/app-context"
import { AvatarWithMood } from "@/components/avatar-with-mood"

export default function CloseCirclePage() {
  const router = useRouter()
  const { users, currentUser, friendships, setFriendships } = useApp()

  const closeFriends = friendships
    .filter((f) => f.userId === currentUser?.id && f.level === "close")
    .map((f) => ({
      ...f,
      user: users.find((u) => u.id === f.friendId),
    }))
    .filter((f) => f.user)

  const regularFriends = friendships
    .filter((f) => f.userId === currentUser?.id && f.level === "friend")
    .map((f) => ({
      ...f,
      user: users.find((u) => u.id === f.friendId),
    }))
    .filter((f) => f.user)

  const toggleCloseCircle = (friendId: string, isClose: boolean) => {
    setFriendships((prev) =>
      prev.map((f) =>
        f.userId === currentUser?.id && f.friendId === friendId ? { ...f, level: isClose ? "friend" : "close" } : f,
      ),
    )
  }

  return (
    <div className="flex min-h-screen flex-col pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 px-4 py-3 backdrop-blur-xl safe-top">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-xl font-semibold">Close Circle</h1>
            <p className="text-xs text-muted-foreground">{closeFriends.length} close friends</p>
          </div>
        </div>
      </header>

      <div className="flex-1 px-4 py-4">
        {/* Info Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6 rounded-xl bg-primary/10 p-4"
        >
          <div className="flex gap-3">
            <Info className="h-5 w-5 shrink-0 text-primary" />
            <div>
              <p className="text-sm font-medium">What is Close Circle?</p>
              <p className="mt-1 text-xs text-muted-foreground">
                Close friends see your private moments, moods, and get priority in your feed. Only add people you trust.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Close Friends */}
        {closeFriends.length > 0 && (
          <div className="mb-6">
            <h3 className="mb-3 flex items-center gap-2 text-sm font-medium">
              <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
              In Your Circle
            </h3>
            <div className="space-y-2">
              {closeFriends.map((friend, index) => (
                <motion.div
                  key={friend.friendId}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-3 rounded-xl bg-amber-500/5 p-3"
                >
                  <AvatarWithMood
                    src={friend.user?.avatar || ""}
                    alt={friend.user?.username || ""}
                    mood={friend.user?.mood}
                    size="md"
                  />
                  <div className="flex-1">
                    <p className="font-medium">{friend.user?.username}</p>
                    <p className="text-xs text-muted-foreground">{friend.user?.bio}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-amber-500 hover:text-amber-600"
                    onClick={() => toggleCloseCircle(friend.friendId, true)}
                  >
                    Remove
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Regular Friends to Add */}
        {regularFriends.length > 0 && (
          <div>
            <h3 className="mb-3 flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Users className="h-4 w-4" />
              Add to Circle
            </h3>
            <div className="space-y-2">
              {regularFriends.map((friend, index) => (
                <motion.div
                  key={friend.friendId}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-muted/50"
                >
                  <AvatarWithMood
                    src={friend.user?.avatar || ""}
                    alt={friend.user?.username || ""}
                    mood={friend.user?.mood}
                    size="md"
                  />
                  <div className="flex-1">
                    <p className="font-medium">{friend.user?.username}</p>
                    <p className="text-xs text-muted-foreground">{friend.user?.bio}</p>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => toggleCloseCircle(friend.friendId, false)}>
                    <Star className="mr-1 h-3 w-3" />
                    Add
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {closeFriends.length === 0 && regularFriends.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Star className="h-8 w-8 text-muted-foreground" />
            </div>
            <h3 className="font-semibold">No friends yet</h3>
            <p className="mt-1 text-sm text-muted-foreground">Add friends to build your close circle</p>
          </div>
        )}
      </div>
    </div>
  )
}
