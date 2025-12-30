"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useApp } from "@/context/app-context"
import { moodConfig } from "@/components/mood-indicator"
import type { MoodType } from "@/lib/types"
import { cn } from "@/lib/utils"

type MoodSelectorProps = {
  isOpen: boolean
  onClose: () => void
}

const moods: MoodType[] = ["chill", "productive", "happy", "overthinking", "low"]

export function MoodSelector({ isOpen, onClose }: MoodSelectorProps) {
  const { currentUser, updateMood } = useApp()
  const [selectedMood, setSelectedMood] = useState<MoodType>(currentUser?.mood || null)

  const handleSave = async () => {
    if (selectedMood) {
      await updateMood(selectedMood)
      onClose()
    }
  }

  return (
    <AnimatePresence>
      {isOpen && (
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
            className="w-full max-w-lg rounded-t-3xl bg-card p-6 shadow-xl safe-bottom"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold">How are you feeling?</h2>
                <p className="text-sm text-muted-foreground">Your mood is visible to friends</p>
              </div>
              <Button variant="ghost" size="icon" className="rounded-full" onClick={onClose}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              {moods.map((mood) => {
                if (!mood) return null
                const config = moodConfig[mood]
                const isSelected = selectedMood === mood

                return (
                  <motion.button
                    key={mood}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedMood(mood)}
                    className={cn(
                      "relative flex items-center gap-3 rounded-xl border-2 p-4 transition-all",
                      isSelected ? "border-primary bg-primary/10" : "border-transparent bg-muted/50 hover:bg-muted",
                    )}
                  >
                    <span className="text-2xl">{config.emoji}</span>
                    <div className="text-left">
                      <p className="font-medium">{config.label}</p>
                      <div className={cn("mt-1 h-2 w-2 rounded-full", config.color)} />
                    </div>
                    {isSelected && (
                      <motion.div
                        layoutId="mood-selected"
                        className="absolute inset-0 rounded-xl border-2 border-primary"
                      />
                    )}
                  </motion.button>
                )
              })}
            </div>

            <div className="mt-6 flex gap-3">
              <Button variant="outline" className="flex-1 bg-transparent" onClick={onClose}>
                Cancel
              </Button>
              <Button className="flex-1" onClick={handleSave} disabled={!selectedMood}>
                Update Mood
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
