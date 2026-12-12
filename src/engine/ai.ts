import { BeyBody, STADIUM_RADIUS } from './physics';

type AIState = 'RECOVER' | 'EXECUTE' | 'EVADE' | 'HUNT' | 'STALK' | 'BRACE';

interface DirectorMemory {
  lastSwitchTime: number;
  stalkPhase: boolean;
  playerCenterSamples: number;
  totalSamples: number;
}

const directorMem: DirectorMemory = {
  lastSwitchTime: 0,
  stalkPhase: false,
  playerCenterSamples: 0,
  totalSamples: 0,
};

/**
 * Alien: Isolation-inspired Dual-Brain AI:
 * 1. Director AI (Macro): Observes player habits (center camping vs edge roaming)
 *    and paces aggression between HUNT and STALK phases.
 * 2. Tactical Behavior Tree (Micro): Ring-Out danger sensor, incoming-charge
 *    evasion/counter, predictive target intercept, and Tornado Ridge orbiting.
 */
export function computeAIInput(
  self: BeyBody,
  opponent: BeyBody,
  difficulty: 'Easy' | 'Normal' | 'Hard' = 'Normal'
): { ax: number; az: number; dash: boolean } {
  const skillMult = difficulty === 'Easy' ? 0.65 : difficulty === 'Hard' ? 1.08 : 0.88;
  const lookahead = difficulty === 'Easy' ? 0.08 : difficulty === 'Hard' ? 0.28 : 0.18;

  // --- 1. DIRECTOR AI (Macro Observation) ---
  const oppR = Math.hypot(opponent.x, opponent.z);
  directorMem.totalSamples += 1;
  if (oppR < 1.5) directorMem.playerCenterSamples += 1;

  const now = performance.now() / 1000;
  if (now - directorMem.lastSwitchTime > (difficulty === 'Hard' ? 2.2 : 3.2)) {
    directorMem.lastSwitchTime = now;
    directorMem.stalkPhase = !directorMem.stalkPhase;
  }
  const playerIsCamper =
    directorMem.totalSamples > 30 &&
    directorMem.playerCenterSamples / directorMem.totalSamples > 0.65;

  // --- 2. SENSORS ---
  const selfR = Math.hypot(self.x, self.z) || 0.001;
  const radialOutVel = (self.x * self.vx + self.z * self.vz) / selfR;

  // Predictive intercept position of opponent
  const predX = opponent.x + opponent.vx * lookahead;
  const predZ = opponent.z + opponent.vz * lookahead;
  const dx = predX - self.x;
  const dz = predZ - self.z;
  const dist = Math.hypot(dx, dz) || 0.001;

  // Incoming threat sensor: is opponent charging fast straight at us?
  const rawDist = Math.hypot(self.x - opponent.x, self.z - opponent.z) || 1;
  const toSelfX = (self.x - opponent.x) / rawDist;
  const toSelfZ = (self.z - opponent.z) / rawDist;
  const closingSpeed = opponent.vx * toSelfX + opponent.vz * toSelfZ;
  const incomingThreat =
    (closingSpeed > 2.4 || opponent.specialActiveTimer > 0) && dist < 2.6;

  // --- 3. BEHAVIOR TREE PRIORITY ---
  let state: AIState = 'HUNT';

  if (selfR > STADIUM_RADIUS * 0.68 || (selfR > STADIUM_RADIUS * 0.5 && radialOutVel > 1.8)) {
    state = 'RECOVER';
  } else if (self.specialGauge >= 100 && (oppR > 2.4 || dist < 2.3)) {
    state = 'EXECUTE';
  } else if (incomingThreat && (self.data.type === 'Stamina' || self.data.type === 'Balance')) {
    state = 'EVADE';
  } else if (self.data.type === 'Defense' && !playerIsCamper) {
    state = 'BRACE';
  } else if (directorMem.stalkPhase && self.data.type !== 'Attack') {
    state = 'STALK';
  } else {
    state = 'HUNT';
  }

  let ax = 0;
  let az = 0;
  let dash = false;

  switch (state) {
    case 'RECOVER': {
      const inX = -self.x / selfR;
      const inZ = -self.z / selfR;
      const tanX = -inZ;
      const tanZ = inX;
      ax = (inX * 0.92 + tanX * 0.25) * skillMult;
      az = (inZ * 0.92 + tanZ * 0.25) * skillMult;
      break;
    }

    case 'EXECUTE': {
      ax = (dx / dist) * skillMult;
      az = (dz / dist) * skillMult;
      dash = true;
      break;
    }

    case 'EVADE': {
      const perpX = -toSelfZ;
      const perpZ = toSelfX;
      const inX = -self.x / selfR;
      const inZ = -self.z / selfR;
      ax = (perpX * 0.8 + inX * 0.4) * skillMult;
      az = (perpZ * 0.8 + inZ * 0.4) * skillMult;
      break;
    }

    case 'BRACE': {
      const cx = -self.x;
      const cz = -self.z;
      const cDist = Math.hypot(cx, cz) || 1;
      if (cDist > 0.6) {
        ax = (cx / cDist) * skillMult * 0.9;
        az = (cz / cDist) * skillMult * 0.9;
      } else {
        ax = (dx / dist) * skillMult * 0.35;
        az = (dz / dist) * skillMult * 0.35;
      }
      break;
    }

    case 'STALK': {
      const desiredR = 2.4;
      const rErr = desiredR - selfR;
      const radX = self.x / selfR;
      const radZ = self.z / selfR;
      const tanX = -radZ;
      const tanZ = radX;
      ax = (tanX * 0.85 + radX * Math.max(-0.6, Math.min(0.6, rErr * 0.4))) * skillMult;
      az = (tanZ * 0.85 + radZ * Math.max(-0.6, Math.min(0.6, rErr * 0.4))) * skillMult;
      break;
    }

    case 'HUNT':
    default: {
      ax = (dx / dist) * skillMult;
      az = (dz / dist) * skillMult;
      break;
    }
  }

  return { ax, az, dash };
}
