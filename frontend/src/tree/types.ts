export interface Vec2 {
  x: number;
  y: number;
}

/** A single node in the grown tree skeleton. */
export interface BranchNode {
  pos: Vec2;
  /** Index of the parent node; -1 for the root. Children always have a higher index. */
  parent: number;
  /** Growth generation (birth order) — drives the reveal animation over time. */
  order: number;
  /** Stroke width from the Da Vinci branching rule (sqrt of child thicknesses²). */
  thickness: number;
  /** Topological depth from the root — drives the bark→canopy colour gradient. */
  depth: number;
  /** Terminal node (no children) → a foliage anchor. */
  isLeaf: boolean;
}

export interface TreeSkeleton {
  nodes: BranchNode[];
  maxOrder: number;
  maxDepth: number;
  /** Indices of leaf nodes where foliage is drawn. */
  leafAnchors: number[];
  width: number;
  height: number;
}

export interface GrowthConfig {
  width: number;
  height: number;
  seed: number;
}
