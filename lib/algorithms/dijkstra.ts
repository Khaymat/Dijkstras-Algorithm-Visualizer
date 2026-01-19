export type Edge = {
  id: string
  source: string
  target: string
  weight: number
}

export type DijkstraStep = {
  current: string | null
  visited: string[]
  distances: Record<string, number>
}

export type DijkstraResult = {
  path: string[]
  distance: number
  visitedOrder: string[]
  steps: DijkstraStep[]
}

export function dijkstra(
  nodes: string[],
  edges: Edge[],
  startNode: string,
  endNode: string
): DijkstraResult | null {
  const distances: Record<string, number> = {}
  const previous: Record<string, string | null> = {}
  const unvisited = new Set(nodes)
  const visitedOrder: string[] = []
  const steps: DijkstraStep[] = []

  // Initialize distances
  nodes.forEach((node) => {
    distances[node] = Infinity
    previous[node] = null
  })
  distances[startNode] = 0

  // Initial Step
  steps.push({
    current: null,
    visited: [],
    distances: { ...distances },
  })

  while (unvisited.size > 0) {
    // Find node with smallest distance
    let closestNode: string | null = null
    let minDistance = Infinity

    for (const node of unvisited) {
      if (distances[node] < minDistance) {
        minDistance = distances[node]
        closestNode = node
      }
    }

    if (closestNode === null || distances[closestNode] === Infinity) {
      break // Remaining nodes are unreachable
    }

    // Record Step: Selected closest node
    steps.push({
      current: closestNode,
      visited: [...visitedOrder],
      distances: { ...distances },
    })

    if (closestNode === endNode) {
        visitedOrder.push(closestNode)
        // Final Step
        steps.push({
            current: closestNode,
            visited: [...visitedOrder],
            distances: { ...distances },
        })
        break
    }

    unvisited.delete(closestNode)
    visitedOrder.push(closestNode)

    // Explore neighbors (Directed)
    const outgoingEdges = edges.filter(e => e.source === closestNode);

    for (const edge of outgoingEdges) {
      const neighbor = edge.target
      if (!unvisited.has(neighbor)) continue

      const alt = distances[closestNode] + edge.weight
      if (alt < distances[neighbor]) {
        distances[neighbor] = alt
        previous[neighbor] = closestNode
      }
    }

    // Step after updating neighbors?
    // Maybe too verbose. Let's just record at start of iteration (selecting node).
  }

  if (distances[endNode] === Infinity) {
    return {
        path: [],
        distance: 0,
        visitedOrder,
        steps // Return steps even if failed
    }
  }

  // Reconstruct path
  const path: string[] = []
  let current: string | null = endNode
  while (current !== null) {
    path.unshift(current)
    current = previous[current]
  }

  return {
    path,
    distance: distances[endNode],
    visitedOrder,
    steps
  }
}
