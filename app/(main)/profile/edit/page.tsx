"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { ArrowLeft, Camera, Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { useApp } from "@/context/app-context"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"

export default function EditProfilePage() {
  const router = useRouter()
  const { currentUser } = useApp()
  const [username, setUsername] = useState(currentUser?.username || "")
  const [displayName, setDisplayName] = useState(currentUser?.display_name || "")
  const [bio, setBio] = useState(currentUser?.bio || "")
  const [isSaving, setIsSaving] = useState(false)

  const handleSave = async () => {
    if (!currentUser) return
    setIsSaving(true)

    // TODO: Update profile in database
    // await fetch("/api/user/profile", {
    //   method: "PATCH",
    //   body: JSON.stringify({ username, display_name: displayName, bio }),
    // })

    setIsSaving(false)
    router.back()
  }

  if (!currentUser) return null

  return (
    <div className="flex min-h-[100dvh] flex-col">
      {/* Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border bg-background/95 px-4 py-3 backdrop-blur-xl safe-top">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" className="rounded-full" onClick={() => router.back()}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-xl font-semibold">Edit Profile</h1>
        </div>
        <Button onClick={handleSave} disabled={isSaving} className="gap-2">
          {isSaving ? (
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
          ) : (
            <Check className="h-4 w-4" />
          )}
          Save
        </Button>
      </header>

      <div className="flex-1 px-4 py-6">
        {/* Avatar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 flex justify-center">
          <div className="relative">
            <Avatar className="h-24 w-24 border-4 border-border">
              <AvatarImage src={currentUser.avatar_url || "/placeholder.svg"} alt={currentUser.username} />
              <AvatarFallback className="bg-primary/10 text-primary text-xl font-medium">
                {currentUser.username.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <button className="absolute -bottom-1 -right-1 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform active:scale-95">
              <Camera className="h-5 w-5" />
            </button>
          </div>
        </motion.div>

        {/* Form */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="space-y-6">
            <div className="space-y-2">
              <label htmlFor="displayName" className="text-sm font-medium">
                Display Name
              </label>
              <Input
                id="displayName"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                placeholder="Your display name"
                className="h-12 text-base"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="username" className="text-sm font-medium">
                Username
              </label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Your username"
                className="h-12 text-base"
              />
              <p className="text-xs text-muted-foreground">This is how others will find and mention you</p>
            </div>

            <div className="space-y-2">
              <label htmlFor="bio" className="text-sm font-medium">
                Bio
              </label>
              <Textarea
                id="bio"
                value={bio}
                onChange={(e) => setBio(e.target.value.slice(0, 150))}
                placeholder="Tell us about yourself"
                rows={4}
                className="resize-none text-base"
              />
              <p className="text-xs text-muted-foreground">{bio.length}/150 characters</p>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Email</label>
              <Input value={currentUser.email} disabled className="h-12 text-base text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Email cannot be changed</p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  )
}
