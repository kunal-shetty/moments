"use client"

import { useState, useRef, useEffect } from "react"
import { motion } from "framer-motion"
import { Mic, Square, Send, X, Play, Pause } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type VoiceRecorderProps = {
  onSend: (audioUrl: string, duration: number) => void
  onCancel: () => void
}

export function VoiceRecorder({ onSend, onCancel }: VoiceRecorderProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isPaused, setIsPaused] = useState(false)
  const [duration, setDuration] = useState(0)
  const [audioUrl, setAudioUrl] = useState<string | null>(null)
  const [waveform, setWaveform] = useState<number[]>([])
  const mediaRecorderRef = useRef<MediaRecorder | null>(null)
  const chunksRef = useRef<Blob[]>([])
  const intervalRef = useRef<NodeJS.Timeout | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const animationRef = useRef<number | null>(null)

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }, [])

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })

      // Set up audio analysis for waveform
      const audioContext = new AudioContext()
      const analyser = audioContext.createAnalyser()
      const source = audioContext.createMediaStreamSource(stream)
      source.connect(analyser)
      analyser.fftSize = 32
      analyserRef.current = analyser

      const mediaRecorder = new MediaRecorder(stream)
      mediaRecorderRef.current = mediaRecorder
      chunksRef.current = []

      mediaRecorder.ondataavailable = (e) => {
        chunksRef.current.push(e.data)
      }

      mediaRecorder.onstop = () => {
        const blob = new Blob(chunksRef.current, { type: "audio/webm" })
        const url = URL.createObjectURL(blob)
        setAudioUrl(url)
        stream.getTracks().forEach((track) => track.stop())
      }

      mediaRecorder.start()
      setIsRecording(true)

      // Start duration timer
      intervalRef.current = setInterval(() => {
        setDuration((prev) => prev + 1)
      }, 1000)

      // Start waveform animation
      const updateWaveform = () => {
        if (analyserRef.current) {
          const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount)
          analyserRef.current.getByteFrequencyData(dataArray)
          const normalized = Array.from(dataArray).map((v) => v / 255)
          setWaveform(normalized.slice(0, 12))
        }
        animationRef.current = requestAnimationFrame(updateWaveform)
      }
      updateWaveform()
    } catch (err) {
      console.error("Error accessing microphone:", err)
    }
  }

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop()
      setIsRecording(false)
      if (intervalRef.current) clearInterval(intervalRef.current)
      if (animationRef.current) cancelAnimationFrame(animationRef.current)
    }
  }

  const handleSend = () => {
    if (audioUrl) {
      onSend(audioUrl, duration)
    }
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="flex items-center gap-3 rounded-2xl bg-muted p-3"
    >
      <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0 rounded-full" onClick={onCancel}>
        <X className="h-4 w-4" />
      </Button>

      {/* Waveform visualization */}
      <div className="flex flex-1 items-center justify-center gap-0.5">
        {(isRecording ? waveform : Array(12).fill(0.2)).map((height, i) => (
          <motion.div
            key={i}
            className="w-1 rounded-full bg-primary"
            animate={{ height: Math.max(4, height * 24) }}
            transition={{ duration: 0.1 }}
          />
        ))}
      </div>

      {/* Duration */}
      <span className="min-w-[40px] text-sm font-mono text-muted-foreground">{formatDuration(duration)}</span>

      {/* Controls */}
      {!audioUrl ? (
        <Button
          size="icon"
          className={cn("h-10 w-10 shrink-0 rounded-full", isRecording && "bg-destructive")}
          onClick={isRecording ? stopRecording : startRecording}
        >
          {isRecording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </Button>
      ) : (
        <Button size="icon" className="h-10 w-10 shrink-0 rounded-full" onClick={handleSend}>
          <Send className="h-4 w-4" />
        </Button>
      )}
    </motion.div>
  )
}

type VoiceMessagePlayerProps = {
  audioUrl: string
  duration: number
  isOwn: boolean
}

export function VoiceMessagePlayer({ audioUrl, duration, isOwn }: VoiceMessagePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false)
  const [progress, setProgress] = useState(0)
  const [playbackRate, setPlaybackRate] = useState(1)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  const togglePlay = () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(audioUrl)
      audioRef.current.playbackRate = playbackRate
      audioRef.current.onended = () => {
        setIsPlaying(false)
        setProgress(0)
      }
      audioRef.current.ontimeupdate = () => {
        if (audioRef.current) {
          setProgress((audioRef.current.currentTime / audioRef.current.duration) * 100)
        }
      }
    }

    if (isPlaying) {
      audioRef.current.pause()
    } else {
      audioRef.current.play()
    }
    setIsPlaying(!isPlaying)
  }

  const cyclePlaybackRate = () => {
    const rates = [1, 1.5, 2]
    const currentIndex = rates.indexOf(playbackRate)
    const newRate = rates[(currentIndex + 1) % rates.length]
    setPlaybackRate(newRate)
    if (audioRef.current) {
      audioRef.current.playbackRate = newRate
    }
  }

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  // Generate static waveform pattern
  const waveformBars = Array.from({ length: 20 }, (_, i) => ({
    height: Math.random() * 0.6 + 0.2,
    played: progress > (i / 20) * 100,
  }))

  return (
    <div className={cn("flex items-center gap-2 rounded-2xl p-3", isOwn ? "bg-primary" : "bg-muted")}>
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "h-8 w-8 shrink-0 rounded-full",
          isOwn ? "text-primary-foreground hover:bg-primary-foreground/10" : "",
        )}
        onClick={togglePlay}
      >
        {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
      </Button>

      {/* Waveform */}
      <div className="flex flex-1 items-center gap-0.5">
        {waveformBars.map((bar, i) => (
          <div
            key={i}
            className={cn(
              "w-1 rounded-full transition-colors",
              bar.played
                ? isOwn
                  ? "bg-primary-foreground"
                  : "bg-primary"
                : isOwn
                  ? "bg-primary-foreground/40"
                  : "bg-muted-foreground/40",
            )}
            style={{ height: `${bar.height * 20}px` }}
          />
        ))}
      </div>

      {/* Duration & Speed */}
      <div className="flex items-center gap-2">
        <span className={cn("text-xs font-mono", isOwn ? "text-primary-foreground/70" : "text-muted-foreground")}>
          {formatDuration(duration)}
        </span>
        <button
          onClick={cyclePlaybackRate}
          className={cn(
            "rounded px-1.5 py-0.5 text-xs font-medium",
            isOwn ? "bg-primary-foreground/20 text-primary-foreground" : "bg-muted-foreground/20 text-foreground",
          )}
        >
          {playbackRate}x
        </button>
      </div>
    </div>
  )
}
