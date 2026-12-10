export type InteractiveObjectId = 'box' | 'toki' | 'memoboard' | 'monitors';

export type Point = {
  x: number; // 0..100 (% of 16:9 map width)
  y: number; // 0..100 (% of 16:9 map height)
};

export type OverworldObjectConfig = {
  id: InteractiveObjectId;
  shortLabel: string;
  title: string;
  hint: string;
  promptLabel: string;
  /** Visual placement rect in % of 16:9 stage */
  rect: {
    left: number;
    top: number;
    width: number;
    height: number;
  };
  /** Foot/base Y line in % used for character depth z-sorting */
  baseY: number;
  /** Walk destination in % when clicking this object */
  approach: Point;
  /** Proximity radius in % for [E] interaction */
  interactRadius: number;
  /** Facing direction when standing in front of object */
  faceRight: boolean;
  /** Side of the stream ('left' | 'right') for automatic bridge routing */
  side: 'left' | 'right';
};

export const INITIAL_PLAYER_POS: Point = { x: 35.5, y: 69.5 };

// Measured directly against the arched wooden footbridge planks on empty-map.webp (debug_walkable_v03 verified)
export const BRIDGE_WEST_ENTRY: Point = { x: 53.5, y: 69.5 };
export const BRIDGE_WEST_RAMP: Point = { x: 59.0, y: 62.0 };
export const BRIDGE_MID: Point = { x: 65.5, y: 55.8 };
export const BRIDGE_RAIL_DEMO_POS: Point = { x: 64.5, y: 63.5 };
export const BRIDGE_EAST_EXIT: Point = { x: 73.2, y: 50.8 };
export const RIGHT_MEADOW_ENTRY: Point = { x: 78.5, y: 47.2 };

export const OVERWORLD_OBJECTS: OverworldObjectConfig[] = [
  {
    id: 'box',
    shortLabel: '명함 상자',
    title: '그루터기 위 보물상자',
    hint: '이메일 복사 · GitHub · 핵심 스택',
    promptLabel: '명함 상자 열기',
    rect: { left: 80.37, top: 19.56, width: 12.37, height: 22.81 },
    baseY: 41.5,
    approach: { x: 82.0, y: 46.8 },
    interactRadius: 11.5,
    faceRight: true,
    side: 'right',
  },
  {
    id: 'toki',
    shortLabel: 'Toki',
    title: '정원 위 Toki 토끼',
    hint: '멀티 AI 에이전트 상태·한도 체험',
    promptLabel: 'Toki 체험하기',
    rect: { left: 36.68, top: 50.96, width: 10.15, height: 19.94 },
    baseY: 67.5,
    approach: { x: 34.0, y: 67.0 },
    interactRadius: 11.0,
    faceRight: true,
    side: 'left',
  },
  {
    id: 'memoboard',
    shortLabel: '메모 보드',
    title: '길가 지식 게시판',
    hint: '검색 → 출처 → 승인 후 Inbox 저장',
    promptLabel: 'LLM 지식 관리',
    rect: { left: 9.56, top: 54.62, width: 18.38, height: 38.9 },
    baseY: 85.0,
    approach: { x: 30.2, y: 78.5 },
    interactRadius: 12.5,
    faceRight: false,
    side: 'left',
  },
  {
    id: 'monitors',
    shortLabel: '프로젝트',
    title: '작업실 듀얼 모니터',
    hint: '아래 프로젝트 사례 목록으로 이동',
    promptLabel: '프로젝트 보기 ↓',
    rect: { left: 16.8, top: 27.5, width: 15.2, height: 17.8 },
    baseY: 46.5,
    approach: { x: 35.5, y: 50.5 },
    interactRadius: 11.0,
    faceRight: false,
    side: 'left',
  },
];

function distToSegment(
  x: number,
  y: number,
  ax: number,
  ay: number,
  bx: number,
  by: number,
  yWeight = 1.0,
): number {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  const t = lenSq === 0 ? 0 : Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / lenSq));
  const px = ax + t * dx;
  const py = ay + t * dy;
  return Math.hypot(x - px, (y - py) * yWeight);
}

/**
 * Checks whether a point (x, y in 0..100%) lies inside the walkable meadow or arched wooden footbridge.
 * Keeps character cleanly on the bridge planks and out of the stream, cottage roof, and dense corner trees.
 */
export function isWalkable(x: number, y: number): boolean {
  if (x < 14 || x > 93 || y < 34 || y > 93) return false;

  // 1. Arched wooden footbridge planks (2 connected segments strictly between front & back rails)
  const dWestArch = distToSegment(
    x,
    y,
    BRIDGE_WEST_ENTRY.x,
    BRIDGE_WEST_ENTRY.y,
    BRIDGE_MID.x,
    BRIDGE_MID.y,
    1.15,
  );
  const dEastArch = distToSegment(
    x,
    y,
    BRIDGE_MID.x,
    BRIDGE_MID.y,
    BRIDGE_EAST_EXIT.x,
    BRIDGE_EAST_EXIT.y,
    1.15,
  );
  if (dWestArch <= 3.6 || dEastArch <= 3.6) return true;

  // 2. Left side meadow & footpaths (cottage steps -> courtyard -> signboard -> bridge west entry)
  const inLeftBounds = x >= 22 && x <= 55.5 && y >= 46 && y <= 90;
  if (inLeftBounds) {
    // Keep off the stream bank curving on upper-right of left zone
    if (x > 45.5 && y < 65.0) return false;
    // Keep off cottage porch interior (upper-left)
    if (x < 33 && y < 53) return false;
    // Keep off signboard wooden posts body
    if (x < 26 && y > 68) return false;
    // Keep off lower-right stream bank below bridge west entry
    if (x > 49 && y > 77.5) return false;
    // Keep off Toki bunny center patch so character walks around Toki nicely
    const distToki = Math.hypot((x - 41.8) * 1.1, (y - 65.5) * 1.3);
    if (distToki < 4.6) return false;
    return true;
  }

  // Lower-left footpath exit
  if (x >= 15 && x <= 34 && y >= 82 && y <= 92) return true;

  // 3. Right side meadow across the bridge (bridge east exit -> stump treasure box clearing)
  const inRightBounds = x >= 72.0 && x <= 92 && y >= 35 && y <= 59;
  if (inRightBounds) {
    // Keep off right-front bridge post & lower-right stream bank
    if (x < 79 && y > 53.5) return false;
    // Keep off upper-left stream bank
    if (x < 76.5 && y < 44.5) return false;
    // Keep off the tree stump body itself
    if (x > 80.5 && x < 91 && y < 43.2) return false;
    return true;
  }

  return false;
}

export function getSide(p: Point): 'left' | 'right' {
  // Stream midline runs near x = 64
  return p.x >= 66 ? 'right' : 'left';
}

/**
 * Builds deterministic walking waypoints along the arched wooden footbridge planks
 * when crossing between the left courtyard and right treasure meadow.
 */
export function buildWalkPath(from: Point, to: Point): Point[] {
  const fromSide = getSide(from);
  const toSide = getSide(to);

  if (fromSide === toSide) {
    return [to];
  }

  if (fromSide === 'left' && toSide === 'right') {
    return [BRIDGE_WEST_ENTRY, BRIDGE_WEST_RAMP, BRIDGE_MID, BRIDGE_EAST_EXIT, RIGHT_MEADOW_ENTRY, to];
  }

  return [RIGHT_MEADOW_ENTRY, BRIDGE_EAST_EXIT, BRIDGE_MID, BRIDGE_WEST_RAMP, BRIDGE_WEST_ENTRY, to];
}

export function findNearestInteractable(pos: Point): OverworldObjectConfig | null {
  let best: OverworldObjectConfig | null = null;
  let bestDist = Infinity;
  for (const obj of OVERWORLD_OBJECTS) {
    const d = Math.hypot(pos.x - obj.approach.x, pos.y - obj.approach.y);
    if (d <= obj.interactRadius && d < bestDist) {
      best = obj;
      bestDist = d;
    }
  }
  return best;
}
