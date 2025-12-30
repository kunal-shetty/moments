"use client"

import { cn } from "@/lib/utils"
import type { MoodType } from "@/lib/types"

const moodConfig: Record<NonNullable<MoodType>, { color: string; label: string; emoji: string }> = {
  chill: { color: "bg-sky-400", label: "Chill", emoji: "😌" },
  productive: { color: "bg-emerald-500", label: "Productive", emoji: "💪" },
  happy: { color: "bg-amber-400", label: "Happy", emoji: "😊" },
  overthinking: { color: "bg-violet-500", label: "Overthinking", emoji: "🤔" },
  low: { color: "bg-slate-400", label: "Low energy", emoji: "😔" },
}

type MoodIndicatorProps = {
  mood: MoodType
  size?: "sm" | "md" | "lg"
  showLabel?: boolean
  className?: string
}

export function MoodIndicator({ mood, size = "sm", showLabel = false, className }: MoodIndicatorProps) {
  if (!mood) return null

  const config = moodConfig[mood]

  const sizeClasses = {
    sm: "h-2 w-2",
    md: "h-3 w-3",
    lg: "h-4 w-4",
  }

  return (
    <div className={cn("flex items-center gap-1.5", className)}>
      <span className={cn("rounded-full animate-pulse", config.color, sizeClasses[size])} />
      {showLabel && (
        <span className="text-xs text-muted-foreground">
          {config.emoji} {config.label}
        </span>
      )}
    </div>
  )
}

export { moodConfig }
