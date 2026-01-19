"use client"

import { useState, useCallback, useEffect } from "react"
import ReactFlow, {
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  addEdge,
  Connection,
  Edge as FlowEdge,
  Node as FlowNode,
  MarkerType,
} from "reactflow"
import "reactflow/dist/style.css"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Separator } from "@/components/ui/separator"
import AnimatedBackground from "@/components/animated-background"
import { dijkstra, Edge, DijkstraResult, DijkstraStep } from "@/lib/algorithms/dijkstra"
import { Play, Pause, SkipBack, SkipForward, ChevronLeft, ChevronRight, Copy, Check, FileJson } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

const initialNodes: FlowNode[] = [
  { id: "1", position: { x: 100, y: 100 }, data: { label: "Node 1" } },
  { id: "2", position: { x: 300, y: 100 }, data: { label: "Node 2" } },
  { id: "3", position: { x: 200, y: 300 }, data: { label: "Node 3" } },
]
const initialEdges: FlowEdge[] = [
  { id: "e1-2", source: "1", target: "2", label: "10", type: "smoothstep", animated: false, markerEnd: { type: MarkerType.ArrowClosed } },
  { id: "e1-3", source: "1", target: "3", label: "5", type: "smoothstep", animated: false, markerEnd: { type: MarkerType.ArrowClosed } },
  { id: "e3-2", source: "3", target: "2", label: "2", type: "smoothstep", animated: false, markerEnd: { type: MarkerType.ArrowClosed } },
]

export default function DijkstraTool() {
  const { toast } = useToast()
  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes)
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges)
  const [startNode, setStartNode] = useState<string>("1")
  const [endNode, setEndNode] = useState<string>("2")
  const [result, setResult] = useState<DijkstraResult | null>(null)
  const [isCopied, setIsCopied] = useState(false)

  // Step-by-step state
  const [steps, setSteps] = useState<DijkstraStep[]>([])
  const [currentStepIndex, setCurrentStepIndex] = useState(-1)
  const [isPlaying, setIsPlaying] = useState(false)
  const [playbackSpeed, setPlaybackSpeed] = useState([800]) // ms

  const onConnect = useCallback(
    (params: Connection) => {
        const weight = Math.floor(Math.random() * 20) + 1;
        setEdges((eds) =>
            addEdge({
                ...params,
                label: weight.toString(),
                type: 'smoothstep',
                markerEnd: { type: MarkerType.ArrowClosed },
                style: { strokeWidth: 1 }
            }, eds)
        )
        toast({
            title: "Edge Connected",
            description: `Added connection with weight: ${weight}`,
        })
    },
    [setEdges, toast]
  )

  const addNode = useCallback(() => {
    if (nodes.length >= 20) {
        toast({
            title: "Limit Reached",
            description: "To ensure performance, node limit is set to 20.",
            variant: "destructive"
        })
        return
    }

    const id = Date.now().toString()
    const newNode: FlowNode = {
      id,
      position: { x: Math.random() * 500, y: Math.random() * 400 },
      data: { label: `Node ${nodes.length + 1}` },
    }
    setNodes((nds) => [...nds, newNode])
  }, [nodes, setNodes, toast])

  const loadPreset = useCallback(() => {
    const presetNodes: FlowNode[] = [
        { id: "A", position: { x: 50, y: 150 }, data: { label: "A" } },
        { id: "B", position: { x: 250, y: 50 }, data: { label: "B" } },
        { id: "C", position: { x: 250, y: 250 }, data: { label: "C" } },
        { id: "D", position: { x: 450, y: 50 }, data: { label: "D" } },
        { id: "E", position: { x: 450, y: 250 }, data: { label: "E" } },
        { id: "F", position: { x: 650, y: 150 }, data: { label: "F" } },
    ]
    const presetEdgesData = [
        { source: "A", target: "B", label: "4" },
        { source: "A", target: "C", label: "2" },
        { source: "B", target: "C", label: "1" },
        { source: "B", target: "D", label: "5" },
        { source: "C", target: "E", label: "8" },
        { source: "C", target: "D", label: "10" },
        { source: "D", target: "E", label: "2" },
        { source: "D", target: "F", label: "6" },
        { source: "E", target: "F", label: "3" },
    ]

    const newEdges: FlowEdge[] = presetEdgesData.map((e, i) => ({
        id: `e-preset-${i}`,
        source: e.source,
        target: e.target,
        label: e.label,
        type: "smoothstep",
        markerEnd: { type: MarkerType.ArrowClosed }
    }))

    setNodes(presetNodes)
    setEdges(newEdges)
    setStartNode("A")
    setEndNode("F")

    // Reset state
    setResult(null)
    setSteps([])
    setCurrentStepIndex(-1)
    setIsPlaying(false)

    toast({
        title: "Preset Loaded",
        description: "Loaded 'Complex Graph' example.",
    })
  }, [setNodes, setEdges, toast])

  const runDijkstra = useCallback(() => {
    // Reset state
    setIsPlaying(false)
    setCurrentStepIndex(-1)

    const algoEdges: Edge[] = edges.map((e) => ({
      id: e.id,
      source: e.source,
      target: e.target,
      weight: parseInt(e.label as string) || 1,
    }))

    const nodeIds = nodes.map((n) => n.id)

    if (!nodeIds.includes(startNode) || !nodeIds.includes(endNode)) {
        toast({
            title: "Invalid Selection",
            description: "Please select valid start and target nodes.",
            variant: "destructive"
        })
        return
    }

    const res = dijkstra(nodeIds, algoEdges, startNode, endNode)

    setResult(res)
    if (res && res.steps.length > 0) {
        setSteps(res.steps)
        setCurrentStepIndex(0)
    } else {
        setSteps([])
        toast({
            title: "No Path Found",
            description: "Could not find a path between selected nodes.",
            variant: "destructive"
        })
    }

  }, [nodes, edges, startNode, endNode, toast])

  const clearGraph = useCallback(() => {
      setNodes(initialNodes);
      setEdges(initialEdges);
      setResult(null);
      setSteps([]);
      setCurrentStepIndex(-1);
      setIsPlaying(false);
      setStartNode("1");
      setEndNode("2");
  }, [setNodes, setEdges]);

  // Handle Playback
  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isPlaying && steps.length > 0 && currentStepIndex < steps.length - 1) {
        interval = setInterval(() => {
            setCurrentStepIndex(c => c + 1)
        }, playbackSpeed[0])
    } else if (currentStepIndex >= steps.length - 1) {
        setIsPlaying(false)
    }
    return () => clearInterval(interval)
  }, [isPlaying, currentStepIndex, steps, playbackSpeed])

  // Visual Update based on Step
  useEffect(() => {
    if (currentStepIndex >= 0 && currentStepIndex < steps.length) {
        const step = steps[currentStepIndex]

        setNodes((nds) => nds.map(n => {
            const isCurrent = n.id === step.current
            const isVisited = step.visited.includes(n.id)
            const distance = step.distances[n.id]

            let bg = '#ffffff' // white
            let border = '1px solid #777'
            let color = '#000'

            if (isCurrent) {
                bg = '#f59e0b' // amber-500
                border = '2px solid #b45309'
                color = '#000'
            } else if (isVisited) {
                bg = '#dbeafe' // blue-100
                border = '2px solid #3b82f6'
                color = '#000'
            }

            const label = n.data.label.split(' (')[0]
            const distLabel = distance === Infinity ? '∞' : distance

            return {
                ...n,
                data: { ...n.data, label: `${label} (${distLabel})` },
                style: { background: bg, border, color, transition: 'all 0.3s ease' }
            }
        }))

    } else if (currentStepIndex === -1) {
         setNodes((nds) => nds.map(n => ({
             ...n,
             data: { ...n.data, label: n.data.label.split(' (')[0] },
             style: { background: '#fff', border: '1px solid #777', color: '#000' }
         })))
    }
  }, [currentStepIndex, steps, setNodes])

  // Final Path Highlight when done
  useEffect(() => {
      if (result && currentStepIndex === steps.length - 1) {
           setEdges((eds) =>
            eds.map((e) => {
                const isPath = result.path.includes(e.source) && result.path.includes(e.target) &&
                               result.path.indexOf(e.target) === result.path.indexOf(e.source) + 1;
                return {
                    ...e,
                    animated: isPath,
                    style: { stroke: isPath ? '#f59e0b' : '#b1b1b7', strokeWidth: isPath ? 3 : 1 },
                }
            })
        )
      } else {
           setEdges((eds) => eds.map(e => ({ ...e, animated: false, style: { stroke: '#b1b1b7', strokeWidth: 1 } })))
      }
  }, [currentStepIndex, steps, result, setEdges])

  const copyResult = () => {
      if (!result) return
      const text = `Shortest Path: ${result.path.join(" -> ")}\nTotal Distance: ${result.distance}`
      navigator.clipboard.writeText(text)
      setIsCopied(true)
      setTimeout(() => setIsCopied(false), 2000)
      toast({ title: "Copied!", description: "Result copied to clipboard." })
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
      <AnimatedBackground />

      <main className="flex-1 container mx-auto px-6 py-12 max-w-7xl relative z-10">

        <div className="mb-8 space-y-4 text-center md:text-left">
          <h1 className="text-3xl md:text-4xl font-bold text-primary mb-2 tracking-tight">Dijkstra's Algorithm Visualizer</h1>
          <p className="text-muted-foreground text-lg max-w-2xl leading-relaxed">
            Visualisasikan pencarian jalur terpendek pada graf. Tambahkan node, hubungkan dengan edge, dan temukan solusi optimal.
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-6 h-[700px] mb-12">
          {/* Sidebar Controls */}
          <Card className="p-4 lg:col-span-1 space-y-6 overflow-y-auto flex flex-col h-full bg-card/50 backdrop-blur-sm">
              <div>
                  <h3 className="font-semibold mb-4 text-primary">Graph Controls</h3>
                  <div className="space-y-3">
                      <Button onClick={loadPreset} className="w-full gap-2" variant="secondary">
                          <FileJson className="h-4 w-4" /> Load Sample
                      </Button>
                      <div className="flex gap-2">
                           <Button onClick={addNode} className="flex-1" variant="outline">Add Node</Button>
                           <Button onClick={clearGraph} className="flex-1" variant="destructive">Reset</Button>
                      </div>
                  </div>
              </div>

              <div className="space-y-4 flex-1">
                  <div className="space-y-2">
                      <Label>Start Node</Label>
                      <Select value={startNode} onValueChange={setStartNode}>
                          <SelectTrigger>
                              <SelectValue placeholder="Select Start" />
                          </SelectTrigger>
                          <SelectContent>
                              {nodes.map(n => (
                                  <SelectItem key={n.id} value={n.id}>{n.data.label.split(' (')[0]}</SelectItem>
                              ))}
                          </SelectContent>
                      </Select>
                  </div>

                  <div className="space-y-2">
                      <Label>Target Node</Label>
                      <Select value={endNode} onValueChange={setEndNode}>
                          <SelectTrigger>
                              <SelectValue placeholder="Select Target" />
                          </SelectTrigger>
                          <SelectContent>
                              {nodes.map(n => (
                                  <SelectItem key={n.id} value={n.id}>{n.data.label.split(' (')[0]}</SelectItem>
                              ))}
                          </SelectContent>
                      </Select>
                  </div>

                  <Button onClick={runDijkstra} className="w-full bg-primary hover:bg-primary/90">Find Shortest Path</Button>
              </div>

              {/* Playback Controls */}
              {steps.length > 0 && (
                  <div className="space-y-4 border-t pt-4 animate-in fade-in slide-in-from-bottom-2">
                       <div className="flex justify-between items-center">
                          <h3 className="font-semibold text-sm">Simulation</h3>
                          <span className="text-xs text-muted-foreground">{currentStepIndex + 1}/{steps.length}</span>
                       </div>

                       <div className="flex justify-center gap-1">
                           {/* Jump to Start */}
                           <Button size="icon" variant="ghost" onClick={() => setCurrentStepIndex(0)} disabled={currentStepIndex <= 0} title="Start">
                               <SkipBack className="h-4 w-4" />
                           </Button>

                           {/* Prev Step */}
                           <Button size="icon" variant="ghost" onClick={() => setCurrentStepIndex(c => Math.max(0, c - 1))} disabled={currentStepIndex <= 0} title="Previous">
                               <ChevronLeft className="h-4 w-4" />
                           </Button>

                           {/* Play/Pause */}
                           <Button size="icon" className="h-8 w-8 rounded-full" variant={isPlaying ? "destructive" : "default"} onClick={() => setIsPlaying(!isPlaying)} title={isPlaying ? "Pause" : "Play"}>
                               {isPlaying ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3 ml-0.5" />}
                           </Button>

                           {/* Next Step */}
                           <Button size="icon" variant="ghost" onClick={() => setCurrentStepIndex(c => Math.min(steps.length - 1, c + 1))} disabled={currentStepIndex >= steps.length - 1} title="Next">
                               <ChevronRight className="h-4 w-4" />
                           </Button>

                           {/* Jump to End */}
                           <Button size="icon" variant="ghost" onClick={() => setCurrentStepIndex(steps.length - 1)} disabled={currentStepIndex >= steps.length - 1} title="End">
                               <SkipForward className="h-4 w-4" />
                           </Button>
                       </div>
                       <div className="space-y-1">
                           <div className="flex justify-between text-xs text-muted-foreground">
                               <span>Speed</span>
                               <span>{playbackSpeed}ms</span>
                           </div>
                           <Slider
                              value={playbackSpeed}
                              onValueChange={setPlaybackSpeed}
                              min={200}
                              max={2000}
                              step={100}
                              className="w-full"
                          />
                       </div>

                       <div className="p-3 bg-muted/50 rounded text-xs border border-border">
                           <p className="font-medium text-foreground">Current State:</p>
                           {currentStepIndex >= 0 && (
                               <div className="mt-1 space-y-1 text-muted-foreground">
                                   <p>Processing: <span className="text-primary">{steps[currentStepIndex].current || "Start"}</span></p>
                                   <p>Visited Nodes: {steps[currentStepIndex].visited.length}</p>
                               </div>
                           )}
                       </div>
                  </div>
              )}

              {/* Result Card */}
              {result && currentStepIndex === steps.length - 1 && (
                  <div className="p-4 bg-primary/10 rounded-lg border border-primary/20 animate-in zoom-in-95">
                      <div className="flex justify-between items-start mb-2">
                          <h4 className="font-semibold text-primary">Result</h4>
                          <Button variant="ghost" size="icon" className="h-6 w-6" onClick={copyResult}>
                              {isCopied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                          </Button>
                      </div>
                      <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                               <span>Total Distance:</span>
                               <span className="font-mono font-bold">{result.distance}</span>
                          </div>
                          <div>
                               <span className="block mb-1">Path:</span>
                               <div className="font-mono text-xs bg-background p-2 rounded border break-all">
                                  {result.path.join(" → ")}
                               </div>
                          </div>
                      </div>
                  </div>
              )}
          </Card>

          {/* Main Visualization Area */}
          <Card className="lg:col-span-3 h-full border-primary/20 overflow-hidden relative shadow-inner bg-slate-50 dark:bg-slate-950/50">
              <ReactFlow
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={onNodesChange}
                  onEdgesChange={onEdgesChange}
                  onConnect={onConnect}
                  fitView
                  className="bg-dots-pattern"
              >
                  <Background color="#888" gap={20} size={1} />
                  <Controls className="bg-background border-primary/20" />
              </ReactFlow>
          </Card>
        </div>

        <div className="mt-16 space-y-4">
            <div className="flex items-center gap-2">
                <h3 className="text-2xl font-semibold text-primary">How it works</h3>
                <Separator className="flex-1" />
            </div>
            <div className="p-6 border border-primary/20 rounded-lg bg-card/50 backdrop-blur-sm">
                <div className="text-muted-foreground space-y-4 leading-relaxed">
                    <p className="mb-4">
                      Algoritma Dijkstra adalah algoritma greedy yang memecahkan masalah jalur terpendek satu sumber untuk graf berarah
                      dengan bobot tepi non-negatif.
                    </p>
                    <h4 className="font-semibold text-primary mb-2">Cara Menggunakan:</h4>
                    <ul className="list-disc pl-5 space-y-2">
                      <li><strong>Tambah Node:</strong> Klik "Add Node" untuk menambah titik baru. Maksimal 20 node.</li>
                      <li><strong>Hubungkan:</strong> Tarik garis dari satu titik (handle) ke titik lain untuk membuat Edge. Bobot akan diacak otomatis (1-20).</li>
                      <li><strong>Pilih Jalur:</strong> Tentukan "Start Node" dan "Target Node" dari dropdown.</li>
                      <li><strong>Jalankan:</strong> Klik "Find Shortest Path" untuk memulai perhitungan.</li>
                      <li><strong>Simulasi:</strong> Gunakan tombol di bawah untuk navigasi langkah demi langkah atau putar otomatis.</li>
                    </ul>
                </div>
            </div>
        </div>

        <footer className="mt-12 py-8 border-t border-border/50 text-center text-muted-foreground">
            <p>
                Credit by <Link href="https://khay.my.id/" className="text-primary hover:underline">Rafi Khairan</Link>
            </p>
        </footer>

      </main>
    </div>
  )
}
