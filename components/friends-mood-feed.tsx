"use client"

import { motion } from "framer-motion"
import { useApp } from "@/context/app-context"
import { AvatarWithMood } from "@/components/avatar-with-mood"
import { moodConfig } from "@/components/mood-indicator"

export function FriendsMoodFeed() {
  const { users, currentUser, friendships } = useApp()

  // Get friends with moods
  const friendsWithMoods = friendships
    .filter((f) => f.userId === currentUser?.id)
    .map((f) => users.find((u) => u.id === f.friendId))
    .filter(Boolean)
    .filter((u) => u?.mood)

  if (friendsWithMoods.length === 0) {
    return null
  }

  return (
    <div className="px-4 py-3">
      <h3 className="mb-3 text-sm font-medium text-muted-foreground">Friends' Vibes</h3>
      <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
        {friendsWithMoods.map((friend, index) => {
          if (!friend?.mood) return null
          const config = moodConfig[friend.mood]

          return (
            <motion.div
              key={friend.id}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: index * 0.05 }}
              className="flex flex-col items-center gap-2"
            >
              <div className="relative">
                <AvatarWithMood src={friend.avatar} alt={friend.username} mood={friend.mood} size="lg" />
              </div>
              <div className="text-center">
                <p className="text-xs font-medium">{friend.username}</p>
                <p className="text-[10px] text-muted-foreground">
                  {config.emoji} {config.label}
                </p>
              </div>
            </motion.div>
          )
        })}
      </div>
    </div>
  )
}
