import type { Barrier, Checkpoint, Platform } from './types';

export type PlayerAnimState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'fall'
  | 'land';

export interface PlayerState {
  x: number; // world units (0-100 horizontal)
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
  // Phase 5 responsive controls & animation state
  coyoteTimer: number;
  jumpBufferTimer: number;
  landTimer: number;
  animState: PlayerAnimState;
}

export interface MovingPlatformState extends Platform {
  baseX: number;
  baseY: number;
  dx: number;
  dy: number;
  moveRangeX?: number;
  moveRangeY?: number;
  moveSpeed?: number;
  phase?: number;
}

export interface InputState {
  left: boolean;
  right: boolean;
  jump: boolean;
  sprint: boolean;
}

export interface PhysicsEvents {
  jumped: boolean;
  landed: boolean;
  stepped: boolean;
  respawned: boolean;
}

export const PHYSICS = {
  gravity: 118,
  walkSpeed: 28,
  runSpeed: 42,
  groundAccel: 210,
  groundDecel: 240,
  airAccel: 145,
  airDecel: 60,
  jumpVelocity: -64, // comfortably reaches every terrace (max height ~17.3 units)
  jumpCutMultiplier: 0.48,
  coyoteTime: 0.12, // forgiving edge-jump timing
  jumpBufferTime: 0.12, // pre-landing jump buffer
  landAnimTime: 0.14,
  maxFallSpeed: 88,
  worldWidth: 100,
  worldHeight: 100,
  fallLimitY: 112,
  platformThickness: 3.5,
  barrierWidth: 2.2,
  walkStepInterval: 0.28,
  runStepInterval: 0.18,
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
    coyoteTimer: 0,
    jumpBufferTimer: 0,
    landTimer: 0,
    animState: 'idle',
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
      moveRangeY: 0,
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

function moveToward(current: number, target: number, maxDelta: number): number {
  if (Math.abs(target - current) <= maxDelta) return target;
  return current + Math.sign(target - current) * maxDelta;
}

export function stepPlayerPhysics(
  player: PlayerState,
  input: InputState,
  platforms: MovingPlatformState[],
  barriers: Barrier[],
  activeCheckpoint: Checkpoint | undefined,
  dt: number,
  jumpJustPressed = false,
): { player: PlayerState; events: PhysicsEvents } {
  const safeDt = Math.min(Math.max(dt, 0), 0.05);
  const events: PhysicsEvents = {
    jumped: false,
    landed: false,
    stepped: false,
    respawned: false,
  };

  let {
    x,
    y,
    vx,
    vy,
    grounded,
    facing,
    ridingPlatformId,
    stepTimer,
    coyoteTimer,
    jumpBufferTimer,
    landTimer,
  } = player;
  const wasGrounded = grounded;

  // Carry player smoothly with moving platform
  if (wasGrounded && ridingPlatformId) {
    const plat = platforms.find((p) => p.id === ridingPlatformId);
    if (plat) {
      x += plat.dx;
      y += plat.dy;
    }
  }

  // Update coyote & jump buffer timers
  if (wasGrounded) {
    coyoteTimer = PHYSICS.coyoteTime;
  } else {
    coyoteTimer = Math.max(0, coyoteTimer - safeDt);
  }

  if (jumpJustPressed) {
    jumpBufferTimer = PHYSICS.jumpBufferTime;
  } else {
    jumpBufferTimer = Math.max(0, jumpBufferTimer - safeDt);
  }

  // Smooth horizontal acceleration & deceleration
  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  const targetSpeed = moveDir * (input.sprint ? PHYSICS.runSpeed : PHYSICS.walkSpeed);
  const accel = grounded
    ? moveDir !== 0
      ? PHYSICS.groundAccel
      : PHYSICS.groundDecel
    : moveDir !== 0
      ? PHYSICS.airAccel
      : PHYSICS.airDecel;

  vx = moveToward(vx, targetSpeed, accel * safeDt);
  if (moveDir < 0) facing = 'left';
  if (moveDir > 0) facing = 'right';

  // Execute buffered jump if within coyote window
  if (jumpBufferTimer > 0 && coyoteTimer > 0) {
    vy = PHYSICS.jumpVelocity;
    grounded = false;
    ridingPlatformId = null;
    coyoteTimer = 0;
    jumpBufferTimer = 0;
    landTimer = 0;
    events.jumped = true;
  }

  // Variable jump height: cut upward velocity when jump button is released early
  if (!input.jump && vy < 0) {
    vy *= Math.pow(PHYSICS.jumpCutMultiplier, safeDt * 12);
  }

  // Gravity
  vy = Math.min(vy + PHYSICS.gravity * safeDt, PHYSICS.maxFallSpeed);

  // --- Horizontal pass (walls & locked barriers) ---
  x += vx * safeDt;

  if (x < 0) {
    x = 0;
    vx = 0;
  } else if (x + player.width > PHYSICS.worldWidth) {
    x = PHYSICS.worldWidth - player.width;
    vx = 0;
  }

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

    if (vy >= 0 && prevBottom <= py + 4.5 && y + player.height >= py) {
      y = py - player.height;
      vy = 0;
      grounded = true;
      ridingPlatformId = plat.id;
    } else if (vy < 0 && prevTop >= py + ph - 2.5 && y <= py + ph) {
      y = py + ph;
      vy = 0;
    }
  }

  if (grounded && !wasGrounded) {
    events.landed = true;
    landTimer = PHYSICS.landAnimTime;
  } else {
    landTimer = Math.max(0, landTimer - safeDt);
  }

  // Footstep rhythm scaled by walk vs run speed
  const speed = Math.abs(vx);
  const isRunning = speed > PHYSICS.walkSpeed + 2;
  if (grounded && speed > 3) {
    stepTimer += safeDt;
    const interval = isRunning
      ? PHYSICS.runStepInterval
      : PHYSICS.walkStepInterval;
    if (stepTimer >= interval) {
      stepTimer = 0;
      events.stepped = true;
    }
  } else {
    stepTimer = 0;
  }

  // Determine visual animation state
  let animState: PlayerAnimState = 'idle';
  if (landTimer > 0 && grounded) {
    animState = 'land';
  } else if (!grounded) {
    animState = vy < 0 ? 'jump' : 'fall';
  } else if (isRunning) {
    animState = 'run';
  } else if (speed > 2) {
    animState = 'walk';
  }

  // Respawn if falling off garden terraces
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
      coyoteTimer,
      jumpBufferTimer,
      landTimer,
      animState,
    },
    events,
  };
}
