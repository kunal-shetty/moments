"use client"

import { motion } from "framer-motion"
import { Heart, MessageCircle, UserPlus, Sparkles, Bell } from "lucide-react"
import { AvatarWithMood } from "@/components/avatar-with-mood"
import { EmptyState } from "@/components/empty-state"
import { formatDistanceToNow } from "date-fns"
import type { Notification } from "@/lib/types"

const activityIcons = {
  message: { icon: MessageCircle, color: "text-primary bg-primary/10" },
  friend_request: { icon: UserPlus, color: "text-emerald-500 bg-emerald-500/10" },
  moment_reaction: { icon: Heart, color: "text-red-500 bg-red-500/10" },
  mood_update: { icon: Sparkles, color: "text-amber-500 bg-amber-500/10" },
}

export default function ActivityPage() {
  // TODO: Fetch notifications from database
  // const { data: notifications } = useSWR("/api/notifications", fetcher)
  const notifications: Notification[] = [] // Empty - will be populated from database

  // Group by time
  const today = new Date().toDateString()
  const todayNotifications = notifications.filter((n) => new Date(n.created_at).toDateString() === today)
  const earlierNotifications = notifications.filter((n) => new Date(n.created_at).toDateString() !== today)

  return (
    <div className="flex min-h-[100dvh] flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-xl safe-top">
        <h1 className="text-xl font-semibold">Activity</h1>
        <p className="text-xs text-muted-foreground">Stay updated with your friends</p>
      </header>

      <div className="flex-1 px-4 py-4">
        {notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No activity yet"
            description="When people interact with you, it will show up here"
          />
        ) : (
          <>
            {/* Today */}
            {todayNotifications.length > 0 && (
              <div className="mb-6">
                <h2 className="mb-3 text-sm font-medium text-muted-foreground">Today</h2>
                <div className="space-y-1">
                  {todayNotifications.map((notification, index) => (
                    <NotificationItem key={notification.id} notification={notification} index={index} />
                  ))}
                </div>
              </div>
            )}

            {/* Earlier */}
            {earlierNotifications.length > 0 && (
              <div>
                <h2 className="mb-3 text-sm font-medium text-muted-foreground">Earlier</h2>
                <div className="space-y-1">
                  {earlierNotifications.map((notification, index) => (
                    <NotificationItem key={notification.id} notification={notification} index={index} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function NotificationItem({ notification, index }: { notification: Notification; index: number }) {
  const config = activityIcons[notification.type]
  const Icon = config.icon

  // TODO: Fetch user data for notification
  // This would come from the notification data or a separate query

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      className="flex items-center gap-3 rounded-xl p-3 transition-colors hover:bg-muted/50 active:bg-muted"
    >
      <div className="relative">
        <AvatarWithMood src={null} alt="User" size="md" />
        <div className={`absolute -bottom-1 -right-1 rounded-full p-1 ${config.color}`}>
          <Icon className="h-3 w-3" />
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm">
          <span className="font-medium">{notification.title}</span>{" "}
          <span className="text-muted-foreground">{notification.body}</span>
        </p>
        <p className="text-xs text-muted-foreground">
          {formatDistanceToNow(new Date(notification.created_at), { addSuffix: true })}
        </p>
      </div>
      {!notification.is_read && <div className="h-2 w-2 shrink-0 rounded-full bg-primary" />}
    </motion.div>
  )
}
