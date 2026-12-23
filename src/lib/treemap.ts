export interface TreemapItem {
  id: string
  value: number
}

export interface TreemapRect {
  id: string
  x: number
  y: number
  w: number
  h: number
}

export function layoutTreemap(items: TreemapItem[], width: number, height: number): TreemapRect[] {
  const sorted = [...items].filter((item) => item.value > 0).sort((a, b) => b.value - a.value)
  const total = sorted.reduce((sum, item) => sum + item.value, 0) || 1
  const scale = (width * height) / total
  const nodes = sorted.map((item) => ({ id: item.id, area: item.value * scale }))
  const rects: TreemapRect[] = []
  squarify(nodes, [], { x: 0, y: 0, w: width, h: height }, rects)
  return rects
}

interface Node {
  id: string
  area: number
}

interface Box {
  x: number
  y: number
  w: number
  h: number
}

function squarify(nodes: Node[], row: Node[], box: Box, out: TreemapRect[]) {
  if (nodes.length === 0) {
    layoutRow(row, box, out)
    return
  }
  const next = nodes[0]
  const side = Math.min(box.w, box.h)
  if (row.length === 0 || worst(row, side) >= worst([...row, next], side)) {
    squarify(nodes.slice(1), [...row, next], box, out)
    return
  }
  const leftover = layoutRow(row, box, out)
  squarify(nodes, [], leftover, out)
}

function worst(row: Node[], side: number): number {
  if (row.length === 0 || side <= 0) return Infinity
  const sum = row.reduce((total, node) => total + node.area, 0)
  const max = Math.max(...row.map((node) => node.area))
  const min = Math.min(...row.map((node) => node.area))
  const side2 = side * side
  const sum2 = sum * sum
  return Math.max((side2 * max) / sum2, sum2 / (side2 * min))
}

function layoutRow(row: Node[], box: Box, out: TreemapRect[]): Box {
  const sum = row.reduce((total, node) => total + node.area, 0)
  if (row.length === 0 || sum <= 0) return box
  if (box.w >= box.h) {
    const rowWidth = sum / box.h
    let y = box.y
    for (const node of row) {
      const h = node.area / rowWidth
      out.push({ id: node.id, x: box.x, y, w: rowWidth, h })
      y += h
    }
    return { x: box.x + rowWidth, y: box.y, w: Math.max(box.w - rowWidth, 0), h: box.h }
  }
  const rowHeight = sum / box.w
  let x = box.x
  for (const node of row) {
    const w = node.area / rowHeight
    out.push({ id: node.id, x, y: box.y, w, h: rowHeight })
    x += w
  }
  return { x: box.x, y: box.y + rowHeight, w: box.w, h: Math.max(box.h - rowHeight, 0) }
}
