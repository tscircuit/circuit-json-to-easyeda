import type { Point } from "circuit-json"

export function getTracePolylines(
  edges: ReadonlyArray<{ from: Point; to: Point }>,
): Point[][] {
  const validEdges = edges.filter(
    (edge) =>
      Math.abs(edge.from.x - edge.to.x) > 1e-9 ||
      Math.abs(edge.from.y - edge.to.y) > 1e-9,
  )
  const visited: Record<number, boolean> = {}
  const polylines: Point[][] = []

  for (let startIdx = 0; startIdx < validEdges.length; startIdx += 1) {
    if (visited[startIdx]) continue
    const seed = validEdges[startIdx]
    if (!seed) continue
    visited[startIdx] = true
    const chain: Point[] = [seed.from, seed.to]

    let extended = true
    while (extended) {
      extended = false
      for (let idx = 0; idx < validEdges.length; idx += 1) {
        if (visited[idx]) continue
        const candidate = validEdges[idx]
        if (!candidate) continue
        const head = chain[0]!
        const tail = chain[chain.length - 1]!

        if (
          Math.abs(tail.x - candidate.from.x) <= 1e-9 &&
          Math.abs(tail.y - candidate.from.y) <= 1e-9
        ) {
          chain.push(candidate.to)
          visited[idx] = true
          extended = true
          break
        }
        if (
          Math.abs(tail.x - candidate.to.x) <= 1e-9 &&
          Math.abs(tail.y - candidate.to.y) <= 1e-9
        ) {
          chain.push(candidate.from)
          visited[idx] = true
          extended = true
          break
        }
        if (
          Math.abs(head.x - candidate.to.x) <= 1e-9 &&
          Math.abs(head.y - candidate.to.y) <= 1e-9
        ) {
          chain.unshift(candidate.from)
          visited[idx] = true
          extended = true
          break
        }
        if (
          Math.abs(head.x - candidate.from.x) <= 1e-9 &&
          Math.abs(head.y - candidate.from.y) <= 1e-9
        ) {
          chain.unshift(candidate.to)
          visited[idx] = true
          extended = true
          break
        }
      }
    }

    polylines.push(chain)
  }

  return polylines
}
