"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, Sun, Moon, Monitor } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

const themes = [
  {
    id: "dark",
    icon: Moon,
    title: "Dark",
    description: "Easy on the eyes",
  },
  {
    id: "light",
    icon: Sun,
    title: "Light",
    description: "Classic bright mode",
  },
  {
    id: "system",
    icon: Monitor,
    title: "System",
    description: "Match your device",
  },
]

export default function AppearancePage() {
  const router = useRouter()
  const [selectedTheme, setSelectedTheme] = useState("dark")

  return (
    <div className="flex min-h-screen flex-col pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/80 px-4 py-3 backdrop-blur-xl safe-top">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold">Appearance</h1>
        </div>
      </header>

      <div className="flex-1 px-4 py-4">
        <h3 className="mb-3 text-sm font-medium text-muted-foreground">Theme</h3>

        <div className="space-y-2">
          {themes.map((theme, index) => (
            <motion.button
              key={theme.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => setSelectedTheme(theme.id)}
              className={cn(
                "flex w-full items-center gap-4 rounded-xl border-2 p-4 transition-all",
                selectedTheme === theme.id
                  ? "border-primary bg-primary/5"
                  : "border-transparent bg-muted/50 hover:bg-muted",
              )}
            >
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-full",
                  selectedTheme === theme.id ? "bg-primary text-primary-foreground" : "bg-background",
                )}
              >
                <theme.icon className="h-5 w-5" />
              </div>
              <div className="flex-1 text-left">
                <p className="font-medium">{theme.title}</p>
                <p className="text-xs text-muted-foreground">{theme.description}</p>
              </div>
              <div
                className={cn(
                  "h-5 w-5 rounded-full border-2",
                  selectedTheme === theme.id ? "border-primary bg-primary" : "border-muted-foreground",
                )}
              >
                {selectedTheme === theme.id && <div className="m-0.5 h-3 w-3 rounded-full bg-primary-foreground" />}
              </div>
            </motion.button>
          ))}
        </div>

        {/* Preview */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-8 overflow-hidden rounded-2xl border border-border"
        >
          <div className="bg-card p-4">
            <p className="text-sm text-muted-foreground">Preview</p>
            <div className="mt-3 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary" />
              <div className="flex-1">
                <div className="h-3 w-24 rounded bg-foreground" />
                <div className="mt-1.5 h-2 w-16 rounded bg-muted-foreground" />
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
