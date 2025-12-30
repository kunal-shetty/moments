"use client"

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { MoodIndicator } from "@/components/mood-indicator"
import type { MoodType } from "@/lib/types"
import { cn } from "@/lib/utils"

type AvatarWithMoodProps = {
  src?: string | null
  alt: string
  mood?: MoodType
  size?: "sm" | "md" | "lg" | "xl"
  className?: string
}

const sizeClasses = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-12 w-12",
  xl: "h-16 w-16",
}

export function AvatarWithMood({ src, alt, mood, size = "md", className }: AvatarWithMoodProps) {
  return (
    <div className={cn("relative", className)}>
      <Avatar className={cn(sizeClasses[size], "border-2 border-border")}>
        <AvatarImage src={src || "/placeholder.svg?height=64&width=64&query=avatar"} alt={alt} />
        <AvatarFallback className="bg-primary/10 text-primary font-medium">
          {alt.slice(0, 2).toUpperCase()}
        </AvatarFallback>
      </Avatar>
      {mood && (
        <div className="absolute -bottom-0.5 -right-0.5 rounded-full bg-background p-0.5">
          <MoodIndicator mood={mood} size={size === "xl" ? "md" : "sm"} />
        </div>
      )}
    </div>
  )
}
