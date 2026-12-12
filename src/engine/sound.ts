import { STADIUM_RADIUS, type BeyBody } from './physics';

type Wave = OscillatorType | 'noise';
type Envelope = { delay?: number; attack?: number; pan?: number; toPan?: number; q?: number };

const stereo = (x: number) => Math.max(-.88, Math.min(.88, x / STADIUM_RADIUS));

// Shared stadium reflections and peak control. Everything, including echoes,
// reaches the mute fader before going to the speakers.
function createMixer(ctx: AudioContext) {
  const master = ctx.createGain();
  master.gain.value = muted ? 0 : .66;
  master.connect(ctx.destination);
  const limiter = ctx.createDynamicsCompressor();
  limiter.threshold.value = -14;
  limiter.knee.value = 8;
  limiter.ratio.value = 7;
  limiter.attack.value = .003;
  limiter.release.value = .14;
  limiter.connect(master);

  const effects = ctx.createGain();
  effects.connect(limiter);
  const wall = ctx.createBiquadFilter();
  wall.frequency.value = 3500;
  effects.connect(wall);
  for (const [seconds, volume, pan] of [[.064, .19, -.65], [.117, .11, .7], [.183, .055, -.2]]) {
    const delay = ctx.createDelay();
    delay.delayTime.value = seconds;
    const gain = ctx.createGain();
    gain.gain.value = volume;
    const reflection = ctx.createStereoPanner();
    reflection.pan.value = pan;
    wall.connect(delay).connect(gain).connect(reflection).connect(limiter);
  }

  const noise = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const samples = noise.getChannelData(0);
  for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
  return { ctx, effects, master, noise, limiter };
}

let mixer: ReturnType<typeof createMixer> | undefined;
let muted = false;
let lastHit = -1;

export function unlockSound() {
  if (typeof AudioContext === 'undefined') return;
  if (!mixer) {
    try {
      mixer = createMixer(new AudioContext());
    } catch {
      return; // Keep the game playable on devices without an audio output.
    }
  }
  if (mixer.ctx.state === 'suspended') void mixer.ctx.resume().catch(() => {});
}

export function setMuted(value: boolean) {
  muted = value;
  if (mixer) mixer.master.gain.setTargetAtTime(value ? 0 : .66, mixer.ctx.currentTime, .006);
}

function sweep(wave: Wave, start: number, end: number, length: number, volume: number,
  { delay = 0, attack = .003, pan = 0, toPan = pan, q = 1 }: Envelope = {}) {
  if (!mixer || muted) return;
  const { ctx, effects, noise } = mixer;
  const t = ctx.currentTime + delay;
  const amp = ctx.createGain();
  amp.gain.setValueAtTime(0, t);
  amp.gain.linearRampToValueAtTime(volume, t + attack);
  amp.gain.exponentialRampToValueAtTime(.0001, t + length);
  const position = ctx.createStereoPanner();
  position.pan.setValueAtTime(pan, t);
  position.pan.linearRampToValueAtTime(toPan, t + length);
  amp.connect(position).connect(effects);

  let frequency: AudioParam;
  let source: AudioScheduledSourceNode;
  if (wave === 'noise') {
    const sample = ctx.createBufferSource();
    sample.buffer = noise;
    sample.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = q;
    sample.connect(filter).connect(amp);
    frequency = filter.frequency;
    sample.start(t, Math.random());
    source = sample;
  } else {
    const osc = ctx.createOscillator();
    osc.type = wave;
    osc.connect(amp);
    frequency = osc.frequency;
    osc.start(t);
    source = osc;
  }
  frequency.setValueAtTime(start, t);
  frequency.exponentialRampToValueAtTime(end, t + length);
  source.stop(t + length);
}

// Each top has a pitched motor and filtered tip friction. Smooth updates
// independently of the renderer's frame rate and fade out on scene teardown.
function createRotor({ ctx, limiter, noise }: ReturnType<typeof createMixer>, id: BeyBody['id']) {
  const motor = ctx.createOscillator();
  motor.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(7),
    new Float32Array([0, 1, .38, .12, .07, 0, .045])));
  const scrape = ctx.createBufferSource();
  scrape.buffer = noise;
  scrape.loop = true;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.value = 2.8;
  const friction = ctx.createGain();
  const pitch = ctx.createGain();
  const pan = ctx.createStereoPanner();
  pitch.gain.value = friction.gain.value = 0;
  motor.connect(pitch).connect(pan);
  scrape.connect(filter).connect(friction).connect(pan);
  pan.connect(limiter);
  motor.start();
  scrape.start(0, id === 'p1' ? 0 : .79);

  return {
    update(b: BeyBody) {
      const t = ctx.currentTime;
      const rpm = b.spin / 100;
      const speed = Math.min(1, Math.hypot(b.vx, b.vz) / 7);
      const boost = b.specialActiveTimer > 0 ? 1.35 : 1;
      const wobble = Math.sin(b.rotationAngle) * (1 - rpm);
      const hz = (id === 'p1' ? 96 : 115) + rpm * 105 + wobble * 13 - b.vz * 1.8;
      motor.frequency.setTargetAtTime(hz * boost, t, .055);
      pitch.gain.setTargetAtTime((.022 + rpm * .036) * boost, t, .06);
      filter.frequency.setTargetAtTime(340 + rpm * 600 + speed * 1460, t, .045);
      friction.gain.setTargetAtTime((.046 + speed * .22) * boost, t, .06);
      pan.pan.setTargetAtTime(stereo(b.x), t, .045);
    },
    stop() {
      const t = ctx.currentTime;
      for (const node of [pitch, friction]) node.gain.setTargetAtTime(0, t, .012);
      motor.stop(t + .08);
      scrape.stop(t + .08);
    },
  };
}

const rotors = new Map<BeyBody['id'], ReturnType<typeof createRotor>>();

function tooth(progress = 0, delay = 0) {
  const pan = -.55 + progress * .011;
  sweep('triangle', 1050 + progress * 11, 330, .058, .22, { delay, pan });
  sweep('noise', 5200, 1900, .046, .32, { delay, pan });
}

export const sound = {
  tooth,
  count(step: number) {
    const hz = 880 - step * 140;
    sweep('sine', 155, 56, .26, .45);
    sweep('triangle', hz, hz * 1.01, .22, .2);
    sweep('noise', 400, 3200, .29, .19, { attack: .17 });
  },
  release(power: number) {
    const force = .5 + power / 200;
    // Progressively closer teeth give even the one-click launch a ripping sound.
    for (let i = 0; i < 12; i++) tooth(i * 9, i * (.019 - i * .00065));
    sweep('noise', 370, 6800, .47, .86 * force, { attack: .106, pan: -.76, toPan: .84 });
    sweep('triangle', 95, 1160 * force, .39, .27, { attack: .098 });
    sweep('sine', 220, 41, .6, .84 * force, { delay: .13 });
    sweep('noise', 4100, 190, .6, .54, { delay: .19, pan: .65, toPan: -.42 });
  },
  spin(b: BeyBody) {
    if (!mixer) return;
    let rotor = rotors.get(b.id);
    if (!rotor) {
      rotor = createRotor(mixer, b.id);
      rotors.set(b.id, rotor);
      sweep('noise', 2750, 260, .27, .4, { pan: stereo(b.x) });
      sweep('sine', 185, 68, .18, .36, { pan: stereo(b.x) });
    }
    rotor.update(b);
  },
  stop() {
    for (const rotor of rotors.values()) rotor.stop();
    rotors.clear();
    lastHit = -1;
  },
  hit(intensity: number, x: number, special: boolean) {
    if (!mixer || mixer.ctx.currentTime - lastHit < .066) return;
    lastHit = mixer.ctx.currentTime;
    const pan = stereo(x);
    const force = .17 + intensity * .5;
    const base = (special ? 585 : 860) * (.93 + Math.random() * .14);
    sweep('noise', 7300, 780, .14, force * .82, { pan });
    sweep('sine', 245, 46, .18 + .17 * force, force * .75, { pan });
    // Inharmonic partials ring at different rates after metal-on-metal contact.
    for (const [ratio, decay, level] of [[1,.42,.21], [1.57,.34,.16], [2.38,.23,.13], [4.16,.14,.09]]) {
      sweep('sine', base * ratio, base * ratio * .985, decay, level * force, { pan, attack: .001 });
    }
    if (intensity > .85 || special) {
      sweep('noise', 3500, 220, .49, .44, { delay: .04, pan, toPan: -pan });
      sweep('triangle', 3900, 1250, .19, .08, { delay: .028, pan });
    }
  },
  special(b: BeyBody) {
    const pan = stereo(b.x);
    const id = b.data.id;
    sweep('sine', 65, 240, .38, .46, { attack: .15, pan });
    if (id.includes('ldrago') || id.includes('l-drago')) {
      for (const hz of [93, 132, 207]) {
        sweep('sawtooth', hz * 2.3, hz * .53, .94, .107, { attack: .092, pan });
        sweep('noise', hz * 8, hz, .89, .63, { q: 4, pan });
      }
    } else if (id.includes('leone')) {
      for (let i = 0; i < 4; i++) {
        const side = i % 2 ? .88 : -.88;
        sweep('noise', 290, 3900, .63, .53, { delay: i * .125, attack: .16, pan: side, toPan: -side });
      }
    } else if (id.includes('pegas')) {
      sweep('noise', 620, 7200, .67, .71, { attack: .18, pan, toPan: -pan });
      for (const [i, hz] of [784, 1175, 1568, 2349, 3136].entries()) {
        sweep('sine', hz, hz * 1.03, .46, .16, { delay: .04 * i, pan });
      }
    } else {
      const hz = { Attack: 1600, Defense: 650, Balance: 1070, Stamina: 1280 }[b.data.type];
      sweep('triangle', 145, hz, .62, .29, { attack: .16, pan, toPan: -pan });
      sweep('noise', 320, hz * 4, .78, .6, { attack: .17, pan, toPan: -pan });
    }
    sweep('sine', 180, 38, .66, .72, { delay: .23 });
  },
  finish(reason: 'Ring Out' | 'Spin Finish', x: number) {
    if (reason === 'Ring Out') {
      sweep('noise', 5400, 260, .51, .66, { pan: 0, toPan: stereo(x) });
      sweep('sine', 230, 36, .5, .69, { delay: .11 });
    } else {
      sweep('triangle', 190, 34, .63, .24);
      for (const delay of [0, .13, .23, .31, .37]) sweep('noise', 1800, 410, .11, .36, { delay });
    }
    for (const [i, hz] of [392, 494, 587, 784].entries()) {
      sweep('triangle', hz, hz, .65, .22, { delay: .36 + i * .093 });
    }
  },
};
