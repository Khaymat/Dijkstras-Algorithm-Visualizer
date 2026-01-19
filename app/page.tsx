"use client"

import dynamic from "next/dynamic"
import { Loader2 } from "lucide-react"

const DijkstraVisualizer = dynamic(
  () => import("@/components/tools/dijkstra-visualizer"),
  {
    loading: () => (
      <div className="flex items-center justify-center min-h-screen w-full bg-background">
        <div className="flex flex-col items-center gap-4 text-muted-foreground">
           <Loader2 className="w-8 h-8 animate-spin text-primary" />
           <p className="text-sm font-medium">Loading Dijkstra Visualizer...</p>
        </div>
      </div>
    ),
    ssr: false
  }
)

export default function HomePage() {
  return <DijkstraVisualizer />
}
