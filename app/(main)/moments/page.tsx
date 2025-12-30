"use client"

import { useState } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Camera, Clock, X, Heart, MessageCircle, Lock, Sparkles } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useApp } from "@/context/app-context"
import { AvatarWithMood } from "@/components/avatar-with-mood"
import { EmptyState } from "@/components/empty-state"
import { InAppCamera } from "@/components/in-app-camera"
import { formatDistanceToNow } from "date-fns"
import { cn } from "@/lib/utils"
import type { Moment, User } from "@/lib/types"

export default function MomentsPage() {
  const { currentUser } = useApp()
  const [showCamera, setShowCamera] = useState(false)
  const [selectedMoment, setSelectedMoment] = useState<Moment | null>(null)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [caption, setCaption] = useState("")

  // TODO: Fetch moments from database
  // const { data: moments } = useSWR("/api/moments", fetcher)
  const moments: Moment[] = [] // Empty - will be populated from database
  const hasPostedToday = false // Check from database

  const handleCapture = (imageData: string) => {
    setCapturedImage(imageData)
  }

  const handlePostMoment = async () => {
    if (!capturedImage) return

    // TODO: Upload image and create moment in database
    // const formData = new FormData()
    // formData.append("image", capturedImage)
    // formData.append("caption", caption)
    // await fetch("/api/moments", { method: "POST", body: formData })

    setCapturedImage(null)
    setCaption("")
  }

  return (
    <div className="flex min-h-[100dvh] flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 px-4 py-3 backdrop-blur-xl safe-top">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Moments</h1>
            <p className="text-xs text-muted-foreground">Share your day authentically</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1.5 rounded-full bg-muted px-3 py-1.5 text-xs">
              <Clock className="h-3.5 w-3.5 text-primary" />
              <span>24h window</span>
            </div>
          </div>
        </div>
      </header>

      {/* Post Moment CTA */}
      {!hasPostedToday && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-4 mt-4 overflow-hidden rounded-2xl bg-gradient-to-r from-primary/20 to-primary/5 p-4"
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold">Share your moment</h3>
              <p className="text-sm text-muted-foreground">Post to unlock friend moments</p>
            </div>
            <Button onClick={() => setShowCamera(true)} className="gap-2">
              <Camera className="h-4 w-4" />
              Capture
            </Button>
          </div>
        </motion.div>
      )}

      {/* Stories Row */}
      <div className="mt-4 px-4">
        <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-hide">
          {/* Your story */}
          <button onClick={() => setShowCamera(true)} className="flex shrink-0 flex-col items-center gap-2">
            <div
              className={cn(
                "relative flex h-16 w-16 items-center justify-center rounded-full",
                hasPostedToday
                  ? "bg-gradient-to-tr from-primary to-primary/60 p-0.5"
                  : "border-2 border-dashed border-muted-foreground/50",
              )}
            >
              {hasPostedToday ? (
                <div className="h-full w-full overflow-hidden rounded-full bg-background p-0.5">
                  <AvatarWithMood src={currentUser?.avatar_url} alt="You" size="xl" />
                </div>
              ) : (
                <Camera className="h-6 w-6 text-muted-foreground" />
              )}
            </div>
            <span className="text-xs text-muted-foreground">You</span>
          </button>

          {/* Friend stories placeholder - will be populated from database */}
          {!hasPostedToday && (
            <>
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex shrink-0 flex-col items-center gap-2 opacity-50">
                  <div className="relative h-16 w-16 overflow-hidden rounded-full bg-muted p-0.5">
                    <div className="flex h-full w-full items-center justify-center rounded-full bg-muted">
                      <Lock className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                  <span className="text-xs text-muted-foreground">???</span>
                </div>
              ))}
            </>
          )}
        </div>
      </div>

      {/* Moments Feed */}
      <div className="flex-1 px-4 py-4">
        <h2 className="mb-4 text-sm font-medium text-muted-foreground">Recent Moments</h2>

        {!hasPostedToday ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center rounded-2xl bg-muted/30 py-16 text-center"
          >
            <Lock className="mb-4 h-12 w-12 text-muted-foreground" />
            <h3 className="font-semibold">Post to unlock</h3>
            <p className="mt-1 max-w-xs text-sm text-muted-foreground text-balance">
              Share your moment to see what your friends are up to
            </p>
            <Button onClick={() => setShowCamera(true)} className="mt-4 gap-2">
              <Camera className="h-4 w-4" />
              Share Now
            </Button>
          </motion.div>
        ) : moments.length === 0 ? (
          <EmptyState
            icon={Sparkles}
            title="No moments yet"
            description="Your friends haven't shared any moments today"
          />
        ) : (
          <div className="grid grid-cols-2 gap-3">{/* Moment cards will be rendered here from database */}</div>
        )}
      </div>

      {/* In-App Camera */}
      <InAppCamera isOpen={showCamera} onClose={() => setShowCamera(false)} onCapture={handleCapture} />

      {/* Captured Image Preview */}
      <AnimatePresence>
        {capturedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col bg-black"
          >
            <div className="flex items-center justify-between p-4 safe-top">
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full bg-white/10 text-white hover:bg-white/20"
                onClick={() => setCapturedImage(null)}
              >
                <X className="h-5 w-5" />
              </Button>
              <Button onClick={handlePostMoment} className="gap-2">
                Share Moment
              </Button>
            </div>

            <div className="flex-1">
              <img src={capturedImage || "/placeholder.svg"} alt="Captured" className="h-full w-full object-contain" />
            </div>

            <div className="p-4 safe-bottom">
              <input
                type="text"
                placeholder="Add a caption..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                className="w-full rounded-xl bg-white/10 px-4 py-3 text-white placeholder:text-white/50 focus:outline-none focus:ring-2 focus:ring-primary"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Moment Viewer */}
      <AnimatePresence>
        {selectedMoment && <MomentViewer moment={selectedMoment} onClose={() => setSelectedMoment(null)} />}
      </AnimatePresence>
    </div>
  )
}

function MomentViewer({ moment, onClose }: { moment: Moment; onClose: () => void }) {
  const [progress, setProgress] = useState(0)

  // TODO: Fetch user data for moment
  const user: User | null = null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black"
    >
      {/* Progress bar */}
      <div className="absolute left-0 right-0 top-0 z-10 px-2 pt-2 safe-top">
        <div className="h-0.5 overflow-hidden rounded-full bg-white/30">
          <div className="h-full bg-white transition-all duration-100" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Header */}
      <div className="absolute left-0 right-0 top-6 z-10 flex items-center justify-between px-4 pt-2 safe-top">
        <div className="flex items-center gap-3">
          <AvatarWithMood src={user?.avatar_url} alt={user?.display_name || "User"} size="md" />
          <div>
            <p className="font-medium text-white">{user?.display_name || "User"}</p>
            <p className="text-xs text-white/70">
              {formatDistanceToNow(new Date(moment.created_at), { addSuffix: true })}
            </p>
          </div>
        </div>
        <Button variant="ghost" size="icon" className="rounded-full text-white hover:bg-white/20" onClick={onClose}>
          <X className="h-6 w-6" />
        </Button>
      </div>

      {/* Image */}
      <img
        src={moment.image_url || "/placeholder.svg"}
        alt={moment.caption || "Moment"}
        className="h-full w-full object-cover"
      />

      {/* Caption */}
      {moment.caption && (
        <div className="absolute bottom-24 left-4 right-4 z-10">
          <p className="text-center text-lg text-white drop-shadow-lg">{moment.caption}</p>
        </div>
      )}

      {/* Bottom actions */}
      <div className="absolute bottom-8 left-0 right-0 z-10 flex justify-center gap-8 safe-bottom">
        <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-white/10 text-white backdrop-blur-sm">
          <Heart className="h-6 w-6" />
        </Button>
        <Button variant="ghost" size="icon" className="h-12 w-12 rounded-full bg-white/10 text-white backdrop-blur-sm">
          <MessageCircle className="h-6 w-6" />
        </Button>
      </div>
    </motion.div>
  )
}
