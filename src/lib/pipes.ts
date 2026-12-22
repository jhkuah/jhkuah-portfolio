export interface PipeNode {
  x: number;
  y: number;
  stage: number;
}

/** Vertical room between a branch point and the node it feeds. */
const LEAD = 40;
const CORNER = 18;

/**
 * Draws the career as pipework, newest stage at the top. The first path is the main line. Each node
 * off that line gets a branch that joins it above and below. The newest stage has nothing above it
 * and the oldest nothing below, so there the branch stops at its node.
 */
export function pipePaths(nodes: PipeNode[]): string[] {
  if (nodes.length === 0) return [];
  const [first] = nodes;
  const oldest = nodes[nodes.length - 1];
  const paths = [`M${first.x} ${first.y}V${oldest.y}`];

  for (const node of nodes) {
    if (node.x <= first.x + CORNER * 2) continue;
    const leave = node.y - LEAD;
    const below = nodes.find((other) => other.stage < node.stage);
    let path =
      node.stage === first.stage
        ? `M${node.x} ${node.y}`
        : `M${first.x} ${leave}H${node.x - CORNER}Q${node.x} ${leave} ${node.x} ${leave + CORNER}`;
    if (below) {
      const rejoin = below.y - LEAD * 2.4;
      path += `V${rejoin - CORNER}Q${node.x} ${rejoin} ${node.x - CORNER} ${rejoin}H${first.x}`;
    } else {
      path += `V${node.y}`;
    }
    paths.push(path);
  }
  return paths;
}
