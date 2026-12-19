let audioCtx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const AudioCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (AudioCtor) {
      audioCtx = new AudioCtor();
    }
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function getNoiseBuffer(ctx: AudioContext): AudioBuffer {
  if (!noiseBuffer || noiseBuffer.sampleRate !== ctx.sampleRate) {
    const len = Math.floor(ctx.sampleRate * 0.5);
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    noiseBuffer = buf;
  }
  return noiseBuffer;
}

/**
 * Unlocks Web Audio on mobile Safari / Android Chrome during the first tap.
 */
export function unlockStudioAudio() {
  const ctx = getCtx();
  if (!ctx) return;
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }
}

export type StudioSoundId =
  | 'pistol'
  | 'rifle'
  | 'playerShot'
  | 'hitMarker'
  | 'stepGrass'
  | 'stepRoad'
  | 'jump'
  | 'land'
  | 'uiClick'
  | 'menuStart'
  | 'shotgun'
  | 'smg'
  | 'sniper'
  | 'minigun'
  | 'flamethrower'
  | 'grenadier'
  | 'mortar'
  | 'cryo'
  | 'fpv'
  | 'tesla'
  | 'pickup'
  | 'railgun'
  | 'antiair'
  | 'commando'
  | 'apc'
  | 'robot'
  | 'robotSmash'
  | 'place'
  | 'upgrade'
  | 'cash'
  | 'crateTick'
  | 'crateOpen'
  | 'levelUp'
  | 'baseHit'
  | 'airstrike'
  | 'freeze'
  | 'repair'
  | 'supplyDrop'
  | 'mine';

export function playStudioSound(type: StudioSoundId, muted: boolean) {
  if (muted) return;
  const ctx = getCtx();
  if (!ctx) return;

  const now = ctx.currentTime;

  if (type === 'playerShot') {
    // Layered realistic tactical carbine shot: filtered noise crack + low punch + bolt click
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1650 + Math.random() * 260, now);
    bp.frequency.exponentialRampToValueAtTime(420, now + 0.11);
    bp.Q.setValueAtTime(0.85, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.22, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    src.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.145);

    const punch = ctx.createOscillator();
    const pGain = ctx.createGain();
    punch.type = 'triangle';
    punch.frequency.setValueAtTime(195 + Math.random() * 18, now);
    punch.frequency.exponentialRampToValueAtTime(48, now + 0.085);
    pGain.gain.setValueAtTime(0.2, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    punch.connect(pGain);
    pGain.connect(ctx.destination);
    punch.start(now);
    punch.stop(now + 0.095);

    const click = ctx.createOscillator();
    const cGain = ctx.createGain();
    click.type = 'square';
    click.frequency.setValueAtTime(2400, now + 0.045);
    click.frequency.exponentialRampToValueAtTime(1100, now + 0.068);
    cGain.gain.setValueAtTime(0.025, now + 0.045);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.072);
    click.connect(cGain);
    cGain.connect(ctx.destination);
    click.start(now + 0.045);
    click.stop(now + 0.075);
    return;
  }

  if (type === 'stepGrass' || type === 'stepRoad') {
    const isRoad = type === 'stepRoad';
    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const filter = ctx.createBiquadFilter();
    filter.type = isRoad ? 'bandpass' : 'lowpass';
    const baseFreq = isRoad ? 760 + Math.random() * 220 : 520 + Math.random() * 180;
    filter.frequency.setValueAtTime(baseFreq, now);
    filter.frequency.exponentialRampToValueAtTime(isRoad ? 240 : 180, now + (isRoad ? 0.06 : 0.09));
    if (isRoad) filter.Q.setValueAtTime(1.4, now);

    const gain = ctx.createGain();
    const peak = isRoad ? 0.085 : 0.065;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + (isRoad ? 0.075 : 0.11));

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.12);

    if (isRoad) {
      const heel = ctx.createOscillator();
      const hGain = ctx.createGain();
      heel.type = 'sine';
      heel.frequency.setValueAtTime(135 + Math.random() * 20, now);
      heel.frequency.exponentialRampToValueAtTime(55, now + 0.05);
      hGain.gain.setValueAtTime(0.055, now);
      hGain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      heel.connect(hGain);
      hGain.connect(ctx.destination);
      heel.start(now);
      heel.stop(now + 0.06);
    }
    return;
  }

  if (type === 'land') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(115, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.12);
    gain.gain.setValueAtTime(0.12, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.14);

    const src = ctx.createBufferSource();
    src.buffer = getNoiseBuffer(ctx);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(420, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.07, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);
    src.connect(lp);
    lp.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.1);
    return;
  }

  if (type === 'jump') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(170, now);
    osc.frequency.exponentialRampToValueAtTime(310, now + 0.1);
    gain.gain.setValueAtTime(0.055, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.12);
    return;
  }

  if (type === 'hitMarker') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1850, now);
    osc.frequency.exponentialRampToValueAtTime(920, now + 0.032);
    gain.gain.setValueAtTime(0.075, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.036);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.04);
    return;
  }

  if (type === 'uiClick') {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(360, now + 0.035);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.04);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
    return;
  }

  if (type === 'menuStart') {
    const notes = [329.63, 440, 659.25];
    notes.forEach((freq, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'triangle';
      const t = now + i * 0.055;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.075, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.34);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + 0.36);
    });
    return;
  }

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.connect(gain);
  gain.connect(ctx.destination);

  if (type === 'pistol') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.08);
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.start(now);
    osc.stop(now + 0.09);
  } else if (type === 'rifle' || type === 'smg' || type === 'commando') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(type === 'smg' ? 350 : 300, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.06);
    gain.gain.setValueAtTime(0.042, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.start(now);
    osc.stop(now + 0.065);
  } else if (type === 'shotgun') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(190, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.14);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.start(now);
    osc.stop(now + 0.15);
  } else if (type === 'flamethrower' || type === 'cryo') {
    osc.type = type === 'cryo' ? 'sine' : 'sawtooth';
    osc.frequency.setValueAtTime(type === 'cryo' ? 680 : 160, now);
    osc.frequency.linearRampToValueAtTime(type === 'cryo' ? 420 : 110, now + 0.12);
    gain.gain.setValueAtTime(0.035, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);
    osc.start(now);
    osc.stop(now + 0.13);
  } else if (type === 'tesla') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(280, now + 0.1);
    gain.gain.setValueAtTime(0.045, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.start(now);
    osc.stop(now + 0.11);
  } else if (type === 'grenadier' || type === 'fpv' || type === 'mortar') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(type === 'fpv' ? 220 : type === 'mortar' ? 115 : 140, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.3);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.32);
    osc.start(now);
    osc.stop(now + 0.32);
  } else if (type === 'sniper' || type === 'railgun') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(type === 'railgun' ? 880 : 620, now);
    osc.frequency.exponentialRampToValueAtTime(75, now + 0.17);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.start(now);
    osc.stop(now + 0.18);
  } else if (type === 'pickup' || type === 'antiair' || type === 'apc') {
    osc.type = 'square';
    osc.frequency.setValueAtTime(type === 'apc' ? 155 : 190, now);
    osc.frequency.exponentialRampToValueAtTime(78, now + 0.06);
    gain.gain.setValueAtTime(0.04, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);
    osc.start(now);
    osc.stop(now + 0.065);
  } else if (type === 'minigun' || type === 'robot') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(type === 'robot' ? 210 : 240, now);
    osc.frequency.exponentialRampToValueAtTime(105, now + 0.045);
    gain.gain.setValueAtTime(0.03, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    osc.start(now);
    osc.stop(now + 0.05);
  } else if (type === 'robotSmash') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(160, now);
    osc.frequency.exponentialRampToValueAtTime(34, now + 0.28);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.start(now);
    osc.stop(now + 0.3);
  } else if (type === 'place') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.09);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
    osc.start(now);
    osc.stop(now + 0.11);
  } else if (type === 'upgrade' || type === 'levelUp') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(440, now);
    osc.frequency.setValueAtTime(660, now + 0.06);
    osc.frequency.setValueAtTime(880, now + 0.12);
    if (type === 'levelUp') {
      osc.frequency.setValueAtTime(1174, now + 0.18);
    }
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.start(now);
    osc.stop(now + 0.28);
  } else if (type === 'crateTick') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(980, now);
    osc.frequency.exponentialRampToValueAtTime(340, now + 0.022);
    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.024);
    osc.start(now);
    osc.stop(now + 0.024);
  } else if (type === 'crateOpen') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(330, now);
    osc.frequency.setValueAtTime(495, now + 0.08);
    osc.frequency.setValueAtTime(660, now + 0.16);
    osc.frequency.setValueAtTime(990, now + 0.24);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
    osc.start(now);
    osc.stop(now + 0.42);
  } else if (type === 'cash') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(784, now);
    osc.frequency.setValueAtTime(1046.5, now + 0.05);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.start(now);
    osc.stop(now + 0.18);
  } else if (type === 'baseHit') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(150, now);
    osc.frequency.exponentialRampToValueAtTime(65, now + 0.22);
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    osc.start(now);
    osc.stop(now + 0.24);
  } else if (type === 'airstrike' || type === 'mine') {
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(type === 'airstrike' ? 185 : 130, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.42);
    gain.gain.setValueAtTime(0.14, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.44);
    osc.start(now);
    osc.stop(now + 0.44);
  } else if (type === 'freeze') {
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1150, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.35);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.37);
    osc.start(now);
    osc.stop(now + 0.37);
  } else if (type === 'repair' || type === 'supplyDrop') {
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.setValueAtTime(659.25, now + 0.08);
    osc.frequency.setValueAtTime(783.99, now + 0.16);
    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
    osc.start(now);
    osc.stop(now + 0.26);
  }
}
