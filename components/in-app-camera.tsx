"use client"

import { useState, useRef, useEffect, useCallback } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { X, RotateCcw, Check, FlipHorizontal, Zap, ZapOff } from "lucide-react"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

type InAppCameraProps = {
  isOpen: boolean
  onClose: () => void
  onCapture: (imageData: string) => void
}

export function InAppCamera({ isOpen, onClose, onCapture }: InAppCameraProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const streamRef = useRef<MediaStream | null>(null)

  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment")
  const [flash, setFlash] = useState(false)
  const [capturedImage, setCapturedImage] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const startCamera = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    // Stop any existing stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      })

      streamRef.current = stream

      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
    } catch (err) {
      console.error("Camera error:", err)
      setError("Could not access camera. Please check permissions.")
    } finally {
      setIsLoading(false)
    }
  }, [facingMode])

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
  }, [])

  useEffect(() => {
    if (isOpen && !capturedImage) {
      startCamera()
    }

    return () => {
      stopCamera()
    }
  }, [isOpen, capturedImage, startCamera, stopCamera])

  const handleFlipCamera = () => {
    setFacingMode((prev) => (prev === "user" ? "environment" : "user"))
  }

  const handleCapture = () => {
    if (!videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    // Mirror if using front camera
    if (facingMode === "user") {
      ctx.translate(canvas.width, 0)
      ctx.scale(-1, 1)
    }

    ctx.drawImage(video, 0, 0)

    const imageData = canvas.toDataURL("image/jpeg", 0.9)
    setCapturedImage(imageData)
    stopCamera()
  }

  const handleRetake = () => {
    setCapturedImage(null)
  }

  const handleConfirm = () => {
    if (capturedImage) {
      onCapture(capturedImage)
      setCapturedImage(null)
      onClose()
    }
  }

  const handleClose = () => {
    stopCamera()
    setCapturedImage(null)
    onClose()
  }

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black"
        >
          {/* Hidden canvas for capture */}
          <canvas ref={canvasRef} className="hidden" />

          {/* Camera preview or captured image */}
          <div className="relative h-full w-full">
            {capturedImage ? (
              <img src={capturedImage || "/placeholder.svg"} alt="Captured" className="h-full w-full object-cover" />
            ) : (
              <>
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  muted
                  className={cn("h-full w-full object-cover", facingMode === "user" && "scale-x-[-1]")}
                />

                {/* Loading overlay */}
                {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  </div>
                )}

                {/* Error message */}
                {error && (
                  <div className="absolute inset-0 flex items-center justify-center bg-black p-6">
                    <div className="text-center">
                      <p className="text-white">{error}</p>
                      <Button onClick={startCamera} variant="outline" className="mt-4 bg-transparent">
                        Try Again
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Flash effect */}
            <AnimatePresence>
              {flash && (
                <motion.div
                  initial={{ opacity: 1 }}
                  animate={{ opacity: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="absolute inset-0 bg-white"
                />
              )}
            </AnimatePresence>
          </div>

          {/* Top controls */}
          <div className="absolute left-0 right-0 top-0 flex items-center justify-between p-4 safe-top">
            <Button
              variant="ghost"
              size="icon"
              className="h-10 w-10 rounded-full bg-black/40 text-white backdrop-blur-sm hover:bg-black/60"
              onClick={handleClose}
            >
              <X className="h-5 w-5" />
            </Button>

            {!capturedImage && (
              <Button
                variant="ghost"
                size="icon"
                className="h-10 w-10 rounded-full bg-black/40 text-white backdrop-blur-sm hover:bg-black/60"
                onClick={() => setFlash((prev) => !prev)}
              >
                {flash ? <Zap className="h-5 w-5" /> : <ZapOff className="h-5 w-5" />}
              </Button>
            )}
          </div>

          {/* Bottom controls */}
          <div className="absolute bottom-0 left-0 right-0 p-6 safe-bottom">
            {capturedImage ? (
              <div className="flex items-center justify-center gap-8">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-14 w-14 rounded-full bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                  onClick={handleRetake}
                >
                  <RotateCcw className="h-6 w-6" />
                </Button>
                <Button
                  size="icon"
                  className="h-16 w-16 rounded-full bg-primary text-primary-foreground"
                  onClick={handleConfirm}
                >
                  <Check className="h-8 w-8" />
                </Button>
              </div>
            ) : (
              <div className="flex items-center justify-center gap-8">
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-14 w-14 rounded-full bg-white/10 text-white backdrop-blur-sm hover:bg-white/20"
                  onClick={handleFlipCamera}
                >
                  <FlipHorizontal className="h-6 w-6" />
                </Button>
                <button
                  className="flex h-20 w-20 items-center justify-center rounded-full bg-white p-1"
                  onClick={handleCapture}
                  disabled={isLoading || !!error}
                >
                  <div className="h-full w-full rounded-full border-4 border-black/10 bg-white transition-transform active:scale-90" />
                </button>
                <div className="h-14 w-14" /> {/* Spacer for alignment */}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
