"use client"

import { useEffect, useRef } from "react"
import { useTheme } from "next-themes"

interface Particle {
  x: number
  y: number
  radius: number
  dx: number
  dy: number
  alpha: number
  targetAlpha: number
}

export default function AnimatedBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { theme } = useTheme()
  const particles = useRef<Particle[]>([])
  const animationFrameId = useRef<number>(0)
  const isVisible = useRef<boolean>(true)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const resizeCanvas = () => {
      canvas.width = window.innerWidth
      canvas.height = window.innerHeight
      initParticles()
    }

    const initParticles = () => {
      particles.current = []
      const particleCount = 50 // Matching the original count but much lighter

      for (let i = 0; i < particleCount; i++) {
        particles.current.push({
          x: Math.random() * canvas.width,
          y: Math.random() * canvas.height,
          radius: Math.random() * 2 + 1,
          dx: (Math.random() - 0.5) * 0.2,
          dy: (Math.random() - 0.5) * 0.2,
          alpha: Math.random() * 0.5 + 0.1,
          targetAlpha: Math.random() * 0.5 + 0.1
        })
      }
    }

    const animate = () => {
      if (!isVisible.current || !ctx || !canvas) return

      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Theme-based colors
      const isDark = theme === "dark" || theme === "system"
      const color = isDark ? "245, 158, 11" : "217, 119, 6" // Amber-500 or similar

      particles.current.forEach(p => {
        // Move
        p.x += p.dx
        p.y += p.dy

        // Wrap around screen
        if (p.x < 0) p.x = canvas.width
        if (p.x > canvas.width) p.x = 0
        if (p.y < 0) p.y = canvas.height
        if (p.y > canvas.height) p.y = 0

        // Pulse alpha
        if (Math.abs(p.alpha - p.targetAlpha) < 0.01) {
          p.targetAlpha = Math.random() * 0.5 + 0.1
        }
        p.alpha += (p.targetAlpha - p.alpha) * 0.02

        // Draw
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2)
        ctx.fillStyle = `rgba(${color}, ${p.alpha})`
        ctx.fill()
      })

      animationFrameId.current = requestAnimationFrame(animate)
    }

    const handleVisibilityChange = () => {
      if (document.hidden) {
        isVisible.current = false
        if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current)
      } else {
        isVisible.current = true
        animate()
      }
    }

    // Initialize
    resizeCanvas()
    animate()

    window.addEventListener("resize", resizeCanvas)
    document.addEventListener("visibilitychange", handleVisibilityChange)

    return () => {
      window.removeEventListener("resize", resizeCanvas)
      document.removeEventListener("visibilitychange", handleVisibilityChange)
      if (animationFrameId.current) cancelAnimationFrame(animationFrameId.current)
    }
  }, [theme])

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0"
      style={{ opacity: 0.6 }}
      aria-hidden="true"
    />
  )
}
