import type { Barrier, Checkpoint, Platform } from './types';

export interface PlayerState {
  x: number; // world units (0-100 horizontal percentage-like space)
  y: number; // world units (0-100 vertical)
  vx: number;
  vy: number;
  width: number;
  height: number;
  grounded: boolean;
  facing: 'left' | 'right';
  ridingPlatformId: string | null;
  respawnCount: number;
  stepTimer: number;
}

export interface MovingPlatformState extends Platform {
  baseX: number;
  baseY: number;
  dx: number; // displacement this frame
  dy: number; // displacement this frame
  moveRangeX?: number;
  moveRangeY?: number;
  moveSpeed?: number;
  phase?: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  jump: boolean;
}

export interface PhysicsEvents {
  jumped: boolean;
  landed: boolean;
  stepped: boolean;
  respawned: boolean;
}

export const PHYSICS = {
  gravity: 118, // units / s^2
  moveSpeed: 34, // units / s
  jumpVelocity: -52, // units / s
  maxFallSpeed: 88,
  worldWidth: 100,
  worldHeight: 100,
  fallLimitY: 112,
  platformThickness: 3.5,
  barrierWidth: 2.2,
  footstepInterval: 0.24,
} as const;

export function createPlayerAtCheckpoint(
  checkpoint: Checkpoint | undefined,
): PlayerState {
  const spawnX = checkpoint ? checkpoint.x : 12;
  const spawnY = checkpoint ? checkpoint.y - 6 : 64;
  return {
    x: spawnX,
    y: spawnY,
    vx: 0,
    vy: 0,
    width: 3.6,
    height: 7.2,
    grounded: false,
    facing: 'right',
    ridingPlatformId: null,
    respawnCount: 0,
    stepTimer: 0,
  };
}

export function createMovingPlatforms(
  platforms: Platform[],
): MovingPlatformState[] {
  return platforms.map((p, index) => {
    const isMoving = p.kind === 'elevated';
    return {
      ...p,
      baseX: p.x,
      baseY: p.y,
      dx: 0,
      dy: 0,
      moveRangeX: isMoving ? 6 : 0,
      moveRangeY: isMoving ? 0 : 0,
      moveSpeed: isMoving ? 1.1 + (index % 2) * 0.3 : 0,
      phase: index * 1.4,
    };
  });
}

export function stepMovingPlatforms(
  platforms: MovingPlatformState[],
  timeSec: number,
): MovingPlatformState[] {
  return platforms.map((p) => {
    if (!p.moveSpeed || (!p.moveRangeX && !p.moveRangeY)) {
      return { ...p, dx: 0, dy: 0 };
    }
    const offset = Math.sin(timeSec * p.moveSpeed + (p.phase ?? 0));
    const nextX = p.baseX + (p.moveRangeX ?? 0) * offset;
    const nextY = p.baseY + (p.moveRangeY ?? 0) * offset;
    return {
      ...p,
      dx: nextX - p.x,
      dy: nextY - p.y,
      x: nextX,
      y: nextY,
    };
  });
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function stepPlayerPhysics(
  player: PlayerState,
  input: InputState,
  platforms: MovingPlatformState[],
  barriers: Barrier[],
  activeCheckpoint: Checkpoint | undefined,
  dt: number,
): { player: PlayerState; events: PhysicsEvents } {
  const safeDt = Math.min(Math.max(dt, 0), 0.05);
  const events: PhysicsEvents = {
    jumped: false,
    landed: false,
    stepped: false,
    respawned: false,
  };

  let { x, y, vx, vy, grounded, facing, ridingPlatformId, stepTimer } = player;
  const wasGrounded = grounded;

  // Carry the player smoothly with the platform they are standing on
  if (wasGrounded && ridingPlatformId) {
    const plat = platforms.find((p) => p.id === ridingPlatformId);
    if (plat) {
      x += plat.dx;
      y += plat.dy;
    }
  }

  // Horizontal input
  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  vx = moveDir * PHYSICS.moveSpeed;
  if (moveDir < 0) facing = 'left';
  if (moveDir > 0) facing = 'right';

  // Jump
  if (input.jump && grounded) {
    vy = PHYSICS.jumpVelocity;
    grounded = false;
    ridingPlatformId = null;
    events.jumped = true;
  }

  // Gravity
  vy = Math.min(vy + PHYSICS.gravity * safeDt, PHYSICS.maxFallSpeed);

  // --- Horizontal pass (walls & locked barriers) ---
  x += vx * safeDt;

  // Clamp to world left/right walls
  if (x < 0) {
    x = 0;
    vx = 0;
  } else if (x + player.width > PHYSICS.worldWidth) {
    x = PHYSICS.worldWidth - player.width;
    vx = 0;
  }

  // Locked color-coded barriers act as solid walls
  for (const barrier of barriers) {
    if (barrier.unlocked) continue;
    const bx = barrier.x - PHYSICS.barrierWidth / 2;
    const by = barrier.y;
    const bw = PHYSICS.barrierWidth;
    const bh = barrier.height;

    if (rectsOverlap(x, y, player.width, player.height, bx, by, bw, bh)) {
      if (vx > 0) {
        x = bx - player.width;
      } else if (vx < 0) {
        x = bx + bw;
      }
      vx = 0;
    }
  }

  // --- Vertical pass (platform tops & ceilings) ---
  const prevBottom = y + player.height;
  const prevTop = y;
  y += vy * safeDt;

  // World ceiling
  if (y < 0) {
    y = 0;
    vy = 0;
  }

  grounded = false;
  ridingPlatformId = null;

  for (const plat of platforms) {
    const px = plat.x;
    const py = plat.y;
    const pw = plat.width;
    const ph = PHYSICS.platformThickness;

    const overlapsX = x + player.width > px && x < px + pw;
    if (!overlapsX) continue;

    // Landing on top of platform
    if (vy >= 0 && prevBottom <= py + 2.5 && y + player.height >= py) {
      y = py - player.height;
      vy = 0;
      grounded = true;
      ridingPlatformId = plat.id;
    }
    // Hitting ceiling (underside of platform)
    else if (vy < 0 && prevTop >= py + ph - 2.5 && y <= py + ph) {
      y = py + ph;
      vy = 0;
    }
  }

  if (grounded && !wasGrounded) {
    events.landed = true;
  }

  // Footstep rhythm when walking on a platform
  if (grounded && Math.abs(vx) > 2) {
    stepTimer += safeDt;
    if (stepTimer >= PHYSICS.footstepInterval) {
      stepTimer = 0;
      events.stepped = true;
    }
  } else {
    stepTimer = 0;
  }

  // Fall off terraces -> respawn at active checkpoint
  if (y > PHYSICS.fallLimitY) {
    const respawned = createPlayerAtCheckpoint(activeCheckpoint);
    events.respawned = true;
    return {
      player: {
        ...respawned,
        respawnCount: player.respawnCount + 1,
      },
      events,
    };
  }

  return {
    player: {
      ...player,
      x,
      y,
      vx,
      vy,
      grounded,
      facing,
      ridingPlatformId,
      stepTimer,
    },
    events,
  };
}
