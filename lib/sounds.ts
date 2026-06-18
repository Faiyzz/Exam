// Web Audio API sound engine — no external files needed
// All sounds are generated programmatically

let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  return ctx;
}

function beep(freq: number, duration: number, type: OscillatorType = 'sine', vol = 0.3) {
  try {
    const c = getCtx();
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.connect(gain);
    gain.connect(c.destination);
    osc.type = type;
    osc.frequency.setValueAtTime(freq, c.currentTime);
    gain.gain.setValueAtTime(vol, c.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
    osc.start(c.currentTime);
    osc.stop(c.currentTime + duration);
  } catch {}
}

function playSequence(notes: { freq: number; dur: number; delay: number; type?: OscillatorType; vol?: number }[]) {
  notes.forEach(n => setTimeout(() => beep(n.freq, n.dur, n.type ?? 'sine', n.vol ?? 0.3), n.delay * 1000));
}

export const sounds = {
  // Short UI click
  click: () => beep(800, 0.05, 'square', 0.15),

  // Wrong password — descending fail
  error: () => playSequence([
    { freq: 400, dur: 0.12, delay: 0 },
    { freq: 280, dur: 0.2,  delay: 0.1, type: 'sawtooth' },
  ]),

  // Loading tick
  tick: () => beep(600, 0.04, 'square', 0.1),

  // Progress bar stuck — eerie drone
  stuckAt99: () => {
    try {
      const c = getCtx();
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.connect(gain); gain.connect(c.destination);
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(120, c.currentTime);
      osc.frequency.linearRampToValueAtTime(90, c.currentTime + 3);
      gain.gain.setValueAtTime(0.08, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 3);
      osc.start(); osc.stop(c.currentTime + 3);
    } catch {}
  },

  // Mash button each press — random boop
  mash: () => beep(300 + Math.random() * 400, 0.08, 'square', 0.2),

  // Sigma achieved — rising fanfare
  sigmaAchieved: () => playSequence([
    { freq: 523, dur: 0.1, delay: 0 },
    { freq: 659, dur: 0.1, delay: 0.1 },
    { freq: 784, dur: 0.1, delay: 0.2 },
    { freq: 1046, dur: 0.4, delay: 0.3 },
  ]),

  // NO button flee — whoosh
  noFlee: () => {
    try {
      const c = getCtx();
      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.connect(gain); gain.connect(c.destination);
      osc.type = 'sine';
      osc.frequency.setValueAtTime(800, c.currentTime);
      osc.frequency.exponentialRampToValueAtTime(200, c.currentTime + 0.2);
      gain.gain.setValueAtTime(0.2, c.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.2);
      osc.start(); osc.stop(c.currentTime + 0.2);
    } catch {}
  },

  // NO explodes — burst
  noExplode: () => {
    [0, 0.05, 0.1, 0.15, 0.2].forEach(d =>
      setTimeout(() => beep(200 + Math.random() * 600, 0.15, 'sawtooth', 0.25), d * 1000)
    );
  },

  // LMS alarm — harsh repeating
  lmsAlarm: () => {
    [0, 0.3, 0.6, 0.9, 1.2, 1.5].forEach(d =>
      setTimeout(() => beep(880, 0.25, 'square', 0.35), d * 1000)
    );
  },

  // Captcha fail
  captchaFail: () => playSequence([
    { freq: 300, dur: 0.15, delay: 0, type: 'sawtooth' },
    { freq: 200, dur: 0.3,  delay: 0.15, type: 'sawtooth' },
  ]),

  // Email send — typing + swoosh
  emailSend: () => {
    for (let i = 0; i < 8; i++) setTimeout(() => beep(400 + i * 40, 0.04, 'square', 0.12), i * 60);
    setTimeout(() => {
      try {
        const c = getCtx();
        const osc = c.createOscillator();
        const gain = c.createGain();
        osc.connect(gain); gain.connect(c.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(400, c.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1200, c.currentTime + 0.3);
        gain.gain.setValueAtTime(0.25, c.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.3);
        osc.start(); osc.stop(c.currentTime + 0.3);
      } catch {}
    }, 600);
  },

  // Email notification ping
  emailPing: () => playSequence([
    { freq: 880, dur: 0.1, delay: 0 },
    { freq: 1100, dur: 0.15, delay: 0.1 },
  ]),

  // Win fanfare
  win: () => playSequence([
    { freq: 523, dur: 0.1, delay: 0 },
    { freq: 659, dur: 0.1, delay: 0.12 },
    { freq: 784, dur: 0.1, delay: 0.24 },
    { freq: 1046, dur: 0.15, delay: 0.36 },
    { freq: 784, dur: 0.1, delay: 0.52 },
    { freq: 1046, dur: 0.5, delay: 0.63 },
  ]),

  // Lose — sad trombone
  lose: () => playSequence([
    { freq: 466, dur: 0.2, delay: 0,   type: 'sawtooth' },
    { freq: 392, dur: 0.2, delay: 0.2, type: 'sawtooth' },
    { freq: 349, dur: 0.2, delay: 0.4, type: 'sawtooth' },
    { freq: 311, dur: 0.5, delay: 0.6, type: 'sawtooth' },
  ]),

  // NapFlix play — lullaby
  napPlay: () => playSequence([
    { freq: 261, dur: 0.3, delay: 0 },
    { freq: 294, dur: 0.3, delay: 0.3 },
    { freq: 261, dur: 0.3, delay: 0.6 },
    { freq: 220, dur: 0.6, delay: 0.9 },
  ]),

  // Diagnosis complete
  diagComplete: () => playSequence([
    { freq: 659, dur: 0.1, delay: 0 },
    { freq: 784, dur: 0.1, delay: 0.12 },
    { freq: 880, dur: 0.3, delay: 0.24 },
  ]),

  // Gift unlock — magical
  giftUnlock: () => {
    [0,0.1,0.2,0.3,0.4,0.5,0.6,0.7].forEach((d, i) => {
      const freqs = [523, 659, 784, 880, 1047, 1319, 1568, 2093];
      setTimeout(() => beep(freqs[i], 0.4, 'sine', 0.2), d * 1000);
    });
  },

  // Wheel spin tick
  wheelTick: () => beep(1200, 0.03, 'square', 0.1),

  // Wheel land
  wheelLand: () => playSequence([
    { freq: 440, dur: 0.1, delay: 0 },
    { freq: 554, dur: 0.2, delay: 0.1 },
  ]),

  // Confetti pop
  confettiPop: () => {
    [0,0.05,0.08,0.12,0.16].forEach(d =>
      setTimeout(() => beep(600 + Math.random() * 800, 0.1, 'sine', 0.15), d * 1000)
    );
  },
};
