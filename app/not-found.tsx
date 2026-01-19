"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Home, ArrowLeft, Terminal } from "lucide-react"
import AnimatedBackground from "@/components/animated-background"

export default function NotFound() {
  const [showContent, setShowContent] = useState(false)

  useEffect(() => {
    const timer = setTimeout(() => setShowContent(true), 300)
    return () => clearTimeout(timer)
  }, [])

  return (
    <div className="min-h-screen bg-background relative overflow-hidden flex items-center justify-center">
      <AnimatedBackground />

      <div className="relative z-10 text-center px-6">
        <div
          className={`transition-all duration-1000 ${showContent ? "opacity-100 translate-y-0" : "opacity-0 translate-y-8"}`}
        >
          <div className="mb-8">
            <h1 className="text-8xl md:text-9xl font-bold text-primary mb-4">404</h1>
            <h2 className="text-2xl md:text-3xl font-semibold text-foreground mb-4">Page Not Found</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
              Halaman yang kamu cari sepertinya hilang di dimensi lain. Atau mungkin belum pernah ada.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/">
              <Button size="lg" className="bg-primary hover:bg-primary/90 text-primary-foreground">
                <Home className="h-4 w-4 mr-2" />
                Kembali ke Home
              </Button>
            </Link>
            <Link href="/projects">
              <Button
                size="lg"
                variant="outline"
                className="border-primary text-primary hover:bg-primary hover:text-primary-foreground bg-transparent"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Lihat Proyek
              </Button>
            </Link>
            <Link href="/terminal">
              <Button
                size="lg"
                variant="outline"
                className="border-primary text-primary hover:bg-primary hover:text-primary-foreground bg-transparent"
              >
                <Terminal className="h-4 w-4 mr-2" />
                Terminal Mode
              </Button>
            </Link>
          </div>

          <div className="mt-12 p-4 border border-primary/20 rounded-lg bg-primary/5 max-w-md mx-auto">
            <p className="text-sm text-muted-foreground italic">
              "Kadang yang hilang justru yang paling dicari. Tapi ini bukan salah satunya."
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
