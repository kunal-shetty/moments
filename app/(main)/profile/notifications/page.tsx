"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, Bell, MessageCircle, Heart, Users, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Switch } from "@/components/ui/switch"

const notificationSettings = [
  {
    id: "messages",
    icon: MessageCircle,
    title: "Messages",
    description: "New messages and replies",
    defaultOn: true,
  },
  {
    id: "reactions",
    icon: Heart,
    title: "Reactions",
    description: "When someone reacts to your messages",
    defaultOn: true,
  },
  {
    id: "moments",
    icon: Sparkles,
    title: "Moments",
    description: "Friend moments and moment reactions",
    defaultOn: true,
  },
  {
    id: "friends",
    icon: Users,
    title: "Friend Activity",
    description: "New followers and friend requests",
    defaultOn: true,
  },
  {
    id: "mood",
    icon: Bell,
    title: "Mood Updates",
    description: "When close friends change their mood",
    defaultOn: false,
  },
]

export default function NotificationsPage() {
  const router = useRouter()
  const [settings, setSettings] = useState<Record<string, boolean>>(
    Object.fromEntries(notificationSettings.map((s) => [s.id, s.defaultOn])),
  )

  const toggleSetting = (id: string) => {
    setSettings((prev) => ({ ...prev, [id]: !prev[id] }))
  }

  return (
    <div className="flex min-h-screen flex-col pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 px-4 py-3 backdrop-blur-xl safe-top">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold">Notifications</h1>
        </div>
      </header>

      <div className="flex-1 px-4 py-4">
        <p className="mb-6 text-sm text-muted-foreground">Choose what notifications you want to receive</p>

        <div className="space-y-2">
          {notificationSettings.map((setting, index) => (
            <motion.div
              key={setting.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="flex items-center gap-4 rounded-xl p-4 transition-colors hover:bg-muted/50"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                <setting.icon className="h-5 w-5" />
              </div>
              <div className="flex-1">
                <p className="font-medium">{setting.title}</p>
                <p className="text-xs text-muted-foreground">{setting.description}</p>
              </div>
              <Switch checked={settings[setting.id]} onCheckedChange={() => toggleSetting(setting.id)} />
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  )
}
