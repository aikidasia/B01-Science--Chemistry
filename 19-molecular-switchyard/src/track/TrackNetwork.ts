import { BAY_CONFIGS } from '../data/reactions';
import { JunctionId, ReactionType, SwitchDir } from '../types';

export type NodeId =
  | 'ENTRY'
  | 'J1'
  | 'J2'
  | 'J3'
  | 'J4'
  | 'BAY_0'
  | 'BAY_1'
  | 'BAY_2'
  | 'BAY_3'
  | 'BAY_4';

export type SegmentId =
  | 'ENTRY_J1'
  | 'J1_J2'
  | 'J1_J3'
  | 'J2_BAY0'
  | 'J2_BAY1'
  | 'J3_BAY2'
  | 'J3_J4'
  | 'J4_BAY3'
  | 'J4_BAY4';

export interface Vec2 {
  x: number;
  y: number;
}

export interface TrackSegmentDef {
  id: SegmentId;
  from: NodeId;
  to: NodeId;
  /** Normalized control point offset for smooth Bezier curve */
  ctrlNx: number;
  ctrlNy: number;
  /** Optional junction and switch direction that activates this branch */
  requiredJunction?: { id: JunctionId; dir: SwitchDir };
  /** If terminal segment, which bay index (0..4) it enters */
  targetBayIndex?: number;
}

export interface YardRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const JUNCTION_IDS: JunctionId[] = ['J1', 'J2', 'J3', 'J4'];

export const JUNCTION_KEYS: Record<JunctionId, string> = {
  J1: '1',
  J2: '2',
  J3: '3',
  J4: '4',
};

/**
 * Normalized node coordinates within the playable yard rectangle [0..1] x [0..1].
 * Arranged for clean isometric readability from upper-left trunk to 5 glowing bays on the right.
 */
export const NODE_NORM_POS: Record<NodeId, { nx: number; ny: number }> = {
  ENTRY: { nx: 0.03, ny: 0.44 },
  J1: { nx: 0.25, ny: 0.44 },
  J2: { nx: 0.48, ny: 0.26 },
  J3: { nx: 0.46, ny: 0.59 },
  J4: { nx: 0.63, ny: 0.74 },
  BAY_0: { nx: 0.80, ny: 0.17 },
  BAY_1: { nx: 0.80, ny: 0.34 },
  BAY_2: { nx: 0.80, ny: 0.51 },
  BAY_3: { nx: 0.80, ny: 0.68 },
  BAY_4: { nx: 0.80, ny: 0.85 },
};

export const TRACK_SEGMENTS: TrackSegmentDef[] = [
  {
    id: 'ENTRY_J1',
    from: 'ENTRY',
    to: 'J1',
    ctrlNx: 0.14,
    ctrlNy: 0.44,
  },
  {
    id: 'J1_J2',
    from: 'J1',
    to: 'J2',
    ctrlNx: 0.35,
    ctrlNy: 0.34,
    requiredJunction: { id: 'J1', dir: 'up' },
  },
  {
    id: 'J1_J3',
    from: 'J1',
    to: 'J3',
    ctrlNx: 0.35,
    ctrlNy: 0.53,
    requiredJunction: { id: 'J1', dir: 'down' },
  },
  {
    id: 'J2_BAY0',
    from: 'J2',
    to: 'BAY_0',
    ctrlNx: 0.62,
    ctrlNy: 0.17,
    requiredJunction: { id: 'J2', dir: 'up' },
    targetBayIndex: 0,
  },
  {
    id: 'J2_BAY1',
    from: 'J2',
    to: 'BAY_1',
    ctrlNx: 0.62,
    ctrlNy: 0.34,
    requiredJunction: { id: 'J2', dir: 'down' },
    targetBayIndex: 1,
  },
  {
    id: 'J3_BAY2',
    from: 'J3',
    to: 'BAY_2',
    ctrlNx: 0.62,
    ctrlNy: 0.51,
    requiredJunction: { id: 'J3', dir: 'up' },
    targetBayIndex: 2,
  },
  {
    id: 'J3_J4',
    from: 'J3',
    to: 'J4',
    ctrlNx: 0.54,
    ctrlNy: 0.70,
    requiredJunction: { id: 'J3', dir: 'down' },
  },
  {
    id: 'J4_BAY3',
    from: 'J4',
    to: 'BAY_3',
    ctrlNx: 0.71,
    ctrlNy: 0.68,
    requiredJunction: { id: 'J4', dir: 'up' },
    targetBayIndex: 3,
  },
  {
    id: 'J4_BAY4',
    from: 'J4',
    to: 'BAY_4',
    ctrlNx: 0.71,
    ctrlNy: 0.85,
    requiredJunction: { id: 'J4', dir: 'down' },
    targetBayIndex: 4,
  },
];

export const SEGMENT_MAP: Record<SegmentId, TrackSegmentDef> = TRACK_SEGMENTS.reduce(
  (acc, seg) => {
    acc[seg.id] = seg;
    return acc;
  },
  {} as Record<SegmentId, TrackSegmentDef>
);

export function computeYardRect(viewW: number, viewH: number): YardRect {
  const isCompact = viewH < 480 || viewW < 860;
  const topPad = isCompact ? 54 : 74;
  const bottomPad = isCompact ? 18 : 28;
  const sidePad = isCompact ? 14 : 24;
  return {
    x: sidePad,
    y: topPad,
    w: Math.max(320, viewW - sidePad * 2),
    h: Math.max(240, viewH - topPad - bottomPad),
  };
}

export function normToWorld(nx: number, ny: number, yard: YardRect): Vec2 {
  return {
    x: yard.x + nx * yard.w,
    y: yard.y + ny * yard.h,
  };
}

export function getNodePos(node: NodeId, yard: YardRect): Vec2 {
  const n = NODE_NORM_POS[node];
  return normToWorld(n.nx, n.ny, yard);
}

/** Evaluate quadratic Bezier point and tangent at t in [0, 1] */
export function sampleSegment(
  segId: SegmentId,
  t: number,
  yard: YardRect
): { x: number; y: number; dx: number; dy: number } {
  const seg = SEGMENT_MAP[segId];
  const p0 = getNodePos(seg.from, yard);
  const p1 = normToWorld(seg.ctrlNx, seg.ctrlNy, yard);
  const p2 = getNodePos(seg.to, yard);
  const u = 1 - t;
  const x = u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x;
  const y = u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y;
  const dx = 2 * u * (p1.x - p0.x) + 2 * t * (p2.x - p1.x);
  const dy = 2 * u * (p1.y - p0.y) + 2 * t * (p2.y - p1.y);
  return { x, y, dx, dy };
}

/** Approximate arc length of a segment in pixels */
export function getSegmentLength(segId: SegmentId, yard: YardRect): number {
  let len = 0;
  let prev = sampleSegment(segId, 0, yard);
  const steps = 16;
  for (let i = 1; i <= steps; i++) {
    const cur = sampleSegment(segId, i / steps, yard);
    len += Math.hypot(cur.x - prev.x, cur.y - prev.y);
    prev = cur;
  }
  return Math.max(1, len);
}

/** Determine the next segment when reaching the end of `segId` given junction switches */
export function getNextSegment(
  segId: SegmentId,
  junctions: Record<JunctionId, SwitchDir>
): SegmentId | null {
  const seg = SEGMENT_MAP[segId];
  switch (seg.to) {
    case 'J1':
      return junctions.J1 === 'up' ? 'J1_J2' : 'J1_J3';
    case 'J2':
      return junctions.J2 === 'up' ? 'J2_BAY0' : 'J2_BAY1';
    case 'J3':
      return junctions.J3 === 'up' ? 'J3_BAY2' : 'J3_J4';
    case 'J4':
      return junctions.J4 === 'up' ? 'J4_BAY3' : 'J4_BAY4';
    default:
      return null;
  }
}

/** Trace the full active route from ENTRY through current junctions to the destination bay */
export function traceActiveRoute(junctions: Record<JunctionId, SwitchDir>): {
  segments: SegmentId[];
  bayIndex: number;
  bayType: ReactionType;
  colorNum: number;
} {
  const segments: SegmentId[] = ['ENTRY_J1'];
  let cur: SegmentId | null = 'ENTRY_J1';
  while (cur) {
    const next = getNextSegment(cur, junctions);
    if (!next) break;
    segments.push(next);
    cur = next;
  }
  const lastSeg = SEGMENT_MAP[segments[segments.length - 1]];
  const bayIndex = lastSeg.targetBayIndex ?? 0;
  const bay = BAY_CONFIGS[bayIndex];
  return {
    segments,
    bayIndex,
    bayType: bay.type,
    colorNum: bay.colorNum,
  };
}
