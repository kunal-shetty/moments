"use client"

import { motion } from "framer-motion"
import { X, Calendar, Flame, Clock, MessageCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { format } from "date-fns"

type MemoryTimelineProps = {
  memory: {
    firstMessageDate: Date
    longestStreak: number
    mostActiveDay: string
    totalMessages: number
  }
  chatName?: string
  onClose: () => void
}

export function MemoryTimeline({ memory, chatName, onClose }: MemoryTimelineProps) {
  const stats = [
    {
      icon: Calendar,
      label: "First message",
      value: format(memory.firstMessageDate, "MMM d, yyyy"),
      color: "text-primary",
    },
    {
      icon: Flame,
      label: "Longest streak",
      value: `${memory.longestStreak} days`,
      color: "text-orange-500",
    },
    {
      icon: Clock,
      label: "Most active day",
      value: memory.mostActiveDay,
      color: "text-accent",
    },
    {
      icon: MessageCircle,
      label: "Total messages",
      value: memory.totalMessages.toLocaleString(),
      color: "text-primary",
    },
  ]

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end justify-center bg-background/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: "100%" }}
        animate={{ y: 0 }}
        exit={{ y: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="w-full max-w-lg rounded-t-3xl bg-card p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold">Memory Timeline</h2>
            <p className="text-sm text-muted-foreground">Your journey with {chatName || "this chat"}</p>
          </div>
          <Button variant="ghost" size="icon" className="rounded-full" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {stats.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="rounded-xl bg-muted/50 p-4"
            >
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
              <p className="mt-2 text-2xl font-bold">{stat.value}</p>
              <p className="text-xs text-muted-foreground">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        <div className="mt-6 rounded-xl bg-gradient-to-r from-primary/10 to-accent/10 p-4 text-center">
          <p className="text-sm text-muted-foreground">You&apos;ve been chatting for</p>
          <p className="text-2xl font-bold">
            {Math.floor((Date.now() - memory.firstMessageDate.getTime()) / (1000 * 60 * 60 * 24))} days
          </p>
        </div>
      </motion.div>
    </motion.div>
  )
}
