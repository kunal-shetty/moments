"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, Globe, UserCheck, Lock, Eye, MessageCircle, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type PrivacyLevel = "public" | "friends" | "close"

const privacyLevels = [
  {
    id: "public" as const,
    icon: Globe,
    title: "Public",
    description: "Anyone can see your profile and moments",
  },
  {
    id: "friends" as const,
    icon: UserCheck,
    title: "Friends Only",
    description: "Only your friends can see your content",
  },
  {
    id: "close" as const,
    icon: Lock,
    title: "Close Circle",
    description: "Only close friends can see everything",
  },
]

const privacyOptions = [
  {
    id: "profile",
    icon: Eye,
    title: "Profile Visibility",
    description: "Who can see your profile",
  },
  {
    id: "moments",
    icon: Sparkles,
    title: "Moments Visibility",
    description: "Who can see your moments",
  },
  {
    id: "messages",
    icon: MessageCircle,
    title: "Message Requests",
    description: "Who can send you messages",
  },
]

export default function PrivacyPage() {
  const router = useRouter()
  const [selectedLevel, setSelectedLevel] = useState<PrivacyLevel>("friends")
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    setIsSaving(true)

    // TODO: Update privacy settings in database
    // await fetch("/api/user/privacy", {
    //   method: "PATCH",
    //   body: JSON.stringify({ privacy_level: selectedLevel }),
    // })

    setIsSaving(false)
    router.back()
  }

  return (
    <div className="flex min-h-[100dvh] flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border bg-background/95 px-4 py-3 backdrop-blur-xl safe-top">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold">Privacy</h1>
        </div>
        <Button onClick={handleSave} disabled={isSaving}>
          {isSaving ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
          ) : (
            "Save"
          )}
        </Button>
      </header>

      <div className="flex-1 px-4 py-4">
        {/* Default Privacy Level */}
        <div className="mb-8">
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">Default Privacy Level</h3>
          <div className="space-y-2">
            {privacyLevels.map((level, index) => (
              <motion.button
                key={level.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                onClick={() => setSelectedLevel(level.id)}
                className={cn(
                  "flex w-full items-center gap-4 rounded-xl border-2 p-4 transition-all",
                  selectedLevel === level.id
                    ? "border-primary bg-primary/5"
                    : "border-transparent bg-muted/50 hover:bg-muted",
                )}
              >
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full",
                    selectedLevel === level.id ? "bg-primary text-primary-foreground" : "bg-background",
                  )}
                >
                  <level.icon className="h-5 w-5" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium">{level.title}</p>
                  <p className="text-xs text-muted-foreground">{level.description}</p>
                </div>
                <div
                  className={cn(
                    "flex h-5 w-5 items-center justify-center rounded-full border-2",
                    selectedLevel === level.id ? "border-primary bg-primary" : "border-muted-foreground",
                  )}
                >
                  {selectedLevel === level.id && <div className="h-2 w-2 rounded-full bg-primary-foreground" />}
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Granular Options */}
        <div>
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">Granular Settings</h3>
          <div className="space-y-2">
            {privacyOptions.map((option, index) => (
              <motion.button
                key={option.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.15 + index * 0.05 }}
                className="flex w-full items-center gap-4 rounded-xl p-4 transition-colors hover:bg-muted/50 active:bg-muted"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                  <option.icon className="h-5 w-5" />
                </div>
                <div className="flex-1 text-left">
                  <p className="font-medium">{option.title}</p>
                  <p className="text-xs text-muted-foreground">{option.description}</p>
                </div>
                <span className="text-sm text-primary">{privacyLevels.find((l) => l.id === selectedLevel)?.title}</span>
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
