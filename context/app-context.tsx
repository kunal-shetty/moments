"use client"
import { createContext, useContext, useState, useEffect, type ReactNode } from "react"
import type { User, MoodType } from "@/lib/types"

type AppContextType = {
  currentUser: User | null
  setCurrentUser: (user: User | null) => void
  isAuthenticated: boolean
  isLoading: boolean
  logout: () => Promise<void>
  updateMood: (mood: MoodType) => Promise<void>
}

const AppContext = createContext<AppContextType | undefined>(undefined)

export function AppProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    // Check session on mount
    checkSession()
  }, [])

  const checkSession = async () => {
    try {
      const res = await fetch("/api/auth/session")
      if (res.ok) {
        const data = await res.json()
        if (data.user) {
          setCurrentUser(data.user)
        }
      }
    } catch (error) {
      console.error("Failed to check session:", error)
    } finally {
      setIsLoading(false)
    }
  }

  const logout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" })
      setCurrentUser(null)
      window.location.href = "/login"
    } catch (error) {
      console.error("Failed to logout:", error)
    }
  }

  const updateMood = async (mood: MoodType) => {
    if (!currentUser) return

    // TODO: Update mood in database
    // await fetch("/api/user/mood", { method: "POST", body: JSON.stringify({ mood }) })

    setCurrentUser({ ...currentUser, mood, mood_updated_at: new Date().toISOString() })
  }

  return (
    <AppContext.Provider
      value={{
        currentUser,
        setCurrentUser,
        isAuthenticated: !!currentUser,
        isLoading,
        logout,
        updateMood,
      }}
    >
      {children}
    </AppContext.Provider>
  )
}

export function useApp() {
  const context = useContext(AppContext)
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider")
  }
  return context
}
