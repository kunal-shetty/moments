"use client"

import { useState } from "react"
import { motion } from "framer-motion"
import { Settings, ChevronRight, Moon, Bell, Shield, Users, Heart, LogOut, Edit3, Camera } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useApp } from "@/context/app-context"
import { AvatarWithMood } from "@/components/avatar-with-mood"
import { MoodSelector } from "@/components/mood-selector"
import { moodConfig, MoodIndicator } from "@/components/mood-indicator"
import { useRouter } from "next/navigation"

export default function ProfilePage() {
  const { currentUser, logout } = useApp()
  const [showMoodSelector, setShowMoodSelector] = useState(false)
  const router = useRouter()

  const handleLogout = async () => {
    await logout()
  }

  if (!currentUser) return null

  return (
    <div className="flex min-h-[100dvh] flex-col pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 flex items-center justify-between border-b border-border bg-background/95 px-4 py-3 backdrop-blur-xl safe-top">
        <h1 className="text-xl font-semibold">Profile</h1>
        <Button variant="ghost" size="icon" className="rounded-full">
          <Settings className="h-5 w-5" />
        </Button>
      </header>

      <div className="flex-1 px-4 py-6">
        {/* Profile Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-primary/10 via-card to-primary/5 p-6"
        >
          <div className="relative">
            {/* Avatar with edit button */}
            <div className="mb-4 flex justify-center">
              <div className="relative">
                <AvatarWithMood
                  src={currentUser.avatar_url}
                  alt={currentUser.display_name || currentUser.username}
                  mood={currentUser.mood}
                  size="xl"
                />
                <button className="absolute -bottom-1 -right-1 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg active:scale-95">
                  <Camera className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Name & Bio */}
            <div className="text-center">
              <h2 className="text-2xl font-bold">@{currentUser.username}</h2>
              {currentUser.bio && <p className="mt-1 text-muted-foreground">{currentUser.bio}</p>}

              {/* Mood */}
              <button
                onClick={() => setShowMoodSelector(true)}
                className="mt-3 inline-flex items-center gap-2 rounded-full bg-background/50 px-4 py-2 backdrop-blur-sm transition-colors hover:bg-background/80 active:scale-95"
              >
                {currentUser.mood && moodConfig[currentUser.mood] ? (
                  <>
                    <span className="text-lg">{moodConfig[currentUser.mood].emoji}</span>
                    <span className="text-sm font-medium">{moodConfig[currentUser.mood].label}</span>
                    <MoodIndicator mood={currentUser.mood} size="sm" />
                  </>
                ) : (
                  <span className="text-sm text-muted-foreground">Set your mood</span>
                )}
                <Edit3 className="ml-1 h-3 w-3 text-muted-foreground" />
              </button>
            </div>

            {/* Stats - will be populated from database */}
            <div className="mt-6 grid grid-cols-4 gap-2">
              {[
                { label: "Friends", value: 0 },
                { label: "Close", value: 0 },
                { label: "Moments", value: 0 },
                { label: "Messages", value: 0 },
              ].map((stat) => (
                <div key={stat.label} className="rounded-xl bg-background/50 px-3 py-2 text-center backdrop-blur-sm">
                  <p className="text-lg font-bold">{stat.value}</p>
                  <p className="text-[10px] text-muted-foreground">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Quick Actions */}
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            className="h-auto flex-col gap-2 bg-transparent py-4"
            onClick={() => router.push("/profile/friends")}
          >
            <Users className="h-5 w-5" />
            <span className="text-xs">Manage Friends</span>
          </Button>
          <Button
            variant="outline"
            className="h-auto flex-col gap-2 bg-transparent py-4"
            onClick={() => router.push("/profile/close-circle")}
          >
            <Heart className="h-5 w-5" />
            <span className="text-xs">Close Circle</span>
          </Button>
        </div>

        {/* Settings Menu */}
        <div className="mt-6 space-y-1">
          <h3 className="mb-3 text-sm font-medium text-muted-foreground">Settings</h3>

          {[
            { icon: Edit3, label: "Edit Profile", href: "/profile/edit" },
            { icon: Bell, label: "Notifications", href: "/profile/notifications" },
            { icon: Shield, label: "Privacy & Security", href: "/profile/privacy" },
            { icon: Moon, label: "Appearance", href: "/profile/appearance" },
          ].map((item) => (
            <button
              key={item.label}
              className="flex w-full items-center gap-4 rounded-xl p-4 transition-colors hover:bg-muted/50 active:bg-muted"
              onClick={() => router.push(item.href)}
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted">
                <item.icon className="h-5 w-5 text-foreground" />
              </div>
              <span className="flex-1 text-left font-medium">{item.label}</span>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </button>
          ))}

          {/* Logout */}
          <button
            className="mt-4 flex w-full items-center gap-4 rounded-xl p-4 text-destructive transition-colors hover:bg-destructive/10 active:bg-destructive/20"
            onClick={handleLogout}
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-destructive/10">
              <LogOut className="h-5 w-5" />
            </div>
            <span className="flex-1 text-left font-medium">Log Out</span>
          </button>
        </div>

        {/* App Info */}
        <div className="mt-8 text-center text-xs text-muted-foreground">
          <p>Vibe v1.0.0</p>
        </div>
      </div>

      <MoodSelector isOpen={showMoodSelector} onClose={() => setShowMoodSelector(false)} />
    </div>
  )
}
