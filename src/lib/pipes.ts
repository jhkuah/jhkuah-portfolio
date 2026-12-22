export interface PipeNode {
  x: number;
  y: number;
  stage: number;
}

/** Vertical room between a branch point and the node it feeds. */
const LEAD = 40;
const CORNER = 18;

/**
 * Draws the career as pipework. The first path is the main line. Each node off that line gets a
 * branch that leaves before its stage and rejoins before the next one, or runs to `end` if it is
 * still going.
 */
export function pipePaths(nodes: PipeNode[], end: number): string[] {
  if (nodes.length === 0) return [];
  const [first] = nodes;
  const paths = [`M${first.x} ${first.y}V${end}`];

  for (const node of nodes) {
    if (node.x <= first.x + CORNER * 2) continue;
    const leave = node.y - LEAD;
    const later = nodes.find((other) => other.stage > node.stage);
    let path = `M${first.x} ${leave}H${node.x - CORNER}Q${node.x} ${leave} ${node.x} ${leave + CORNER}`;
    if (later) {
      const rejoin = later.y - LEAD * 2.4;
      path += `V${rejoin - CORNER}Q${node.x} ${rejoin} ${node.x - CORNER} ${rejoin}H${first.x}`;
    } else {
      path += `V${end}`;
    }
    paths.push(path);
  }
  return paths;
}
