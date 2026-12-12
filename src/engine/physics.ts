import { ULTIMATE_SECONDS } from '../data/ultimates';
import type { BeybladeData } from '@/data/beyblades';

export const STADIUM_RADIUS = 5.2;
export const RING_OUT_RADIUS = 5.45;

export interface BeyBody {
  id: 'p1' | 'p2';
  data: BeybladeData;
  x: number;
  z: number;
  vx: number;
  vz: number;
  spin: number; // 0 to 100
  specialGauge: number; // 0 to 100
  specialActiveTimer: number; // seconds remaining
  rotationAngle: number;
  tiltX: number;
  tiltZ: number;
}

export interface CollisionEvent {
  x: number;
  z: number;
  intensity: number;
}

export function createBeyBody(
  id: 'p1' | 'p2',
  data: BeybladeData,
  launchPower: number // 0.5 to 1.2
): BeyBody {
  const startX = id === 'p1' ? -2.2 : 2.2;
  const startZ = id === 'p1' ? 0.8 : -0.8;
  const tangentSpeed = (data.stats.speed / 100) * 4.5 * launchPower;

  return {
    id,
    data,
    x: startX,
    z: startZ,
    vx: id === 'p1' ? tangentSpeed * 0.4 : -tangentSpeed * 0.4,
    vz: id === 'p1' ? -tangentSpeed : tangentSpeed,
    spin: Math.min(100, 75 + launchPower * 25),
    specialGauge: 0,
    specialActiveTimer: 0,
    rotationAngle: 0,
    tiltX: 0,
    tiltZ: 0,
  };
}

export function getStadiumHeight(x: number, z: number): number {
  const r = Math.sqrt(x * x + z * z);
  const norm = Math.min(r / STADIUM_RADIUS, 1.2);
  return norm * norm * 1.15;
}

export function stepPhysics(
  b1: BeyBody,
  b2: BeyBody,
  input1: { ax: number; az: number; dash: boolean },
  input2: { ax: number; az: number; dash: boolean },
  dt: number
): { collision: CollisionEvent | null; winner: 'p1' | 'p2' | null; reason: 'Ring Out' | 'Spin Finish' | null } {
  const clampedDt = Math.min(dt, 0.05);

  const bodies = [
    { body: b1, opponent: b2, input: input1 },
    { body: b2, opponent: b1, input: input2 },
  ];

  // Resolve both activations before moving either Bey.
  for (const { body, opponent, input } of bodies) {
    body.specialActiveTimer = Math.max(0, body.specialActiveTimer - clampedDt);
    if (body.specialActiveTimer > 0) continue;
    body.specialGauge = Math.min(100, body.specialGauge + 8 * clampedDt);
    if (!input.dash || body.specialGauge < 100) continue;
    body.specialGauge = 0;
    body.specialActiveTimer = ULTIMATE_SECONDS;
    const effect = body.data.specialMove.effect;
    if (effect === 'comet' || effect === 'slash' || effect === 'drain') {
      const dx = opponent.x - body.x;
      const dz = opponent.z - body.z;
      const speed = effect === 'comet' ? 6.6 : 5;
      const distance = Math.hypot(dx, dz) || 1;
      body.vx = body.vx * .3 + speed * dx / distance;
      body.vz = body.vz * .3 + speed * dz / distance;
    }
  }

  const active = (b: BeyBody) => b.specialActiveTimer > 0 ? b.data.specialMove.effect : null;
  for (const { body, opponent } of bodies) {
    const effect = active(body);
    if (!effect) continue;
    const dx = opponent.x - body.x;
    const dz = opponent.z - body.z;
    const distance = Math.hypot(dx, dz) || 1;
    if (effect === 'orbit') body.spin = Math.min(100, body.spin + 3 * clampedDt);
    if (distance > 2.6) continue;
    if (effect === 'gravity') {
      const factor = Math.exp(-2.1 * clampedDt);
      opponent.vx *= factor;
      opponent.vz *= factor;
    } else if (effect === 'cyclone') {
      const push = 8 * clampedDt / distance;
      opponent.vx += dx * push;
      opponent.vz += dz * push;
    } else if (effect === 'flame') {
      opponent.spin = Math.max(0, opponent.spin - 4 * clampedDt);
    }
  }

  for (const { body, input } of bodies) {
    // Bowl gravity pulling toward center (0,0)
    const r = Math.sqrt(body.x * body.x + body.z * body.z);
    if (r > 0.01) {
      const bowlForce = 3.6 * (r / STADIUM_RADIUS);
      body.vx -= (body.x / r) * bowlForce * clampedDt;
      body.vz -= (body.z / r) * bowlForce * clampedDt;
    }

    // Player / AI steering force
    const accel = (body.data.stats.speed / 100) * 7.5 * (body.specialActiveTimer > 0 ? 1.45 : 1);
    body.vx += input.ax * accel * clampedDt;
    body.vz += input.az * accel * clampedDt;

    // Tip friction (Attack = faster/more friction, Stamina = less friction)
    const drag =
      body.data.type === 'Stamina'
        ? 0.992
        : body.data.type === 'Defense'
        ? 0.985
        : 0.988;
    body.vx *= Math.pow(drag, clampedDt * 60);
    body.vz *= Math.pow(drag, clampedDt * 60);

    // Update position
    body.x += body.vx * clampedDt;
    body.z += body.vz * clampedDt;

    // Spin decay
    const staminaFactor = 1.4 - (body.data.stats.stamina / 100) * 0.85;
    if (active(body) !== 'orbit') {
      body.spin = Math.max(0, body.spin - 2.6 * staminaFactor * clampedDt);
    }

    // Visual rotation
    const spinDir = body.data.spinDirection === 'Left' ? -1 : 1;
    body.rotationAngle += spinDir * (body.spin / 100) * 38 * clampedDt;

    // Wobble when low spin
    const wobble = body.spin < 30 ? ((30 - body.spin) / 30) * 0.25 : 0.03;
    body.tiltX = Math.sin(body.rotationAngle * 0.3) * wobble;
    body.tiltZ = Math.cos(body.rotationAngle * 0.3) * wobble;
  }

  // Collision detection between b1 and b2
  let collision: CollisionEvent | null = null;
  const dx = b2.x - b1.x;
  const dz = b2.z - b1.z;
  const dist = Math.sqrt(dx * dx + dz * dz);
  const minDist = 1.12;

  if (dist < minDist && dist > 0.0001) {
    const nx = dx / dist;
    const nz = dz / dist;

    // Separate overlapping beys
    const overlap = minDist - dist;
    b1.x -= nx * overlap * 0.5;
    b1.z -= nz * overlap * 0.5;
    b2.x += nx * overlap * 0.5;
    b2.z += nz * overlap * 0.5;

    // Relative velocity along normal
    const rvx = b2.vx - b1.vx;
    const rvz = b2.vz - b1.vz;
    const velAlongNormal = rvx * nx + rvz * nz;

    if (velAlongNormal < 0) {
      const m1 = b1.data.stats.weight * (active(b1) === 'shield' ? 2 : 1);
      const m2 = b2.data.stats.weight * (active(b2) === 'shield' ? 2 : 1);
      const restitution = 1.15;

      const j = (-(1 + restitution) * velAlongNormal) / (1 / m1 + 1 / m2);
      const impulseX = j * nx;
      const impulseZ = j * nz;

      const attack = (b: BeyBody) => (b.data.stats.attack / 100) * (active(b) === 'comet' ? 1.8 : 1);
      const atk1 = attack(b1);
      const atk2 = attack(b2);
      const def1 = b1.data.stats.defense / 100;
      const def2 = b2.data.stats.defense / 100;

      b1.vx -= (impulseX / m1) * (1 + atk2 * 0.45 - def1 * 0.25);
      b1.vz -= (impulseZ / m1) * (1 + atk2 * 0.45 - def1 * 0.25);
      b2.vx += (impulseX / m2) * (1 + atk1 * 0.45 - def2 * 0.25);
      b2.vz += (impulseZ / m2) * (1 + atk1 * 0.45 - def2 * 0.25);

      const impact = Math.min(1.5, Math.abs(velAlongNormal) * 0.25);
      const damage = (attacker: BeyBody, defender: BeyBody, atk: number, def: number) => {
        const slash = active(attacker) === 'slash' ? 3.5 : 0;
        const guard = active(defender) === 'shield' ? .35 : 1;
        return Math.max(0, impact * (3.5 * atk - def * 1.2 + slash) * guard);
      };
      const steal1 = active(b1) === 'drain' ? Math.min(b2.spin, 3 * impact) : 0;
      const steal2 = active(b2) === 'drain' ? Math.min(b1.spin, 3 * impact) : 0;
      b1.spin = Math.min(100, Math.max(0, b1.spin - damage(b2, b1, atk2, def1) + steal1 - steal2));
      b2.spin = Math.min(100, Math.max(0, b2.spin - damage(b1, b2, atk1, def2) + steal2 - steal1));

      for (const { body } of bodies) {
        if (!active(body)) body.specialGauge = Math.min(100, body.specialGauge + 22);
      }

      collision = {
        x: (b1.x + b2.x) * 0.5,
        z: (b1.z + b2.z) * 0.5,
        intensity: impact,
      };
    }
  }

  // Check Ring-Out
  const r1 = Math.sqrt(b1.x * b1.x + b1.z * b1.z);
  const r2 = Math.sqrt(b2.x * b2.x + b2.z * b2.z);

  if (r1 > RING_OUT_RADIUS) {
    return { collision, winner: 'p2', reason: 'Ring Out' };
  }
  if (r2 > RING_OUT_RADIUS) {
    return { collision, winner: 'p1', reason: 'Ring Out' };
  }

  // Check Spin Finish
  if (b1.spin <= 0 && b2.spin <= 0) {
    return { collision, winner: b1.spin >= b2.spin ? 'p1' : 'p2', reason: 'Spin Finish' };
  }
  if (b1.spin <= 0) {
    return { collision, winner: 'p2', reason: 'Spin Finish' };
  }
  if (b2.spin <= 0) {
    return { collision, winner: 'p1', reason: 'Spin Finish' };
  }

  return { collision, winner: null, reason: null };
}
