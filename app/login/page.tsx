'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { sounds } from '@/lib/sounds';

const WRONG_ERRORS = [
  "INCORRECT. The Ministry has noted your failure.",
  "ACCESS DENIED. Your academic suffering has not been verified.",
  "WRONG PASSWORD. Have you tried: crying into your notes?",
  "INVALID CREDENTIALS. Trauma level insufficient to proceed.",
  "ERROR 403: You are too well-rested to enter.",
  "AUTHENTICATION FAILED. Please resubmit your soul.",
  "INCORRECT. The Bureau of Academic Affairs has been notified.",
  "WRONG. Our records show you still think you passed that one exam.",
  "ACCESS BLOCKED. System detects unresolved GPA grief.",
  "FAILED. Please submit Form 7-B (Proof of Suffering) to continue.",
  "NEGATIVE. The Ministry requires additional documentation of stress.",
  "ERROR: Password too short. Just like your sleep schedule.",
];

const MASH_LABELS = [
  "I WILL BE SIGMA 💪",
  "LET ME COOK 🍳",
  "I AM THE MAIN CHARACTER",
  "RIZZ ACTIVATED ✨",
  "NO CAP FR FR 🔥",
  "SLAY THE SYSTEM 💅",
  "BESTIE I GOT THIS",
  "TOUCH GRASS LATER 🌿",
  "GRINDSET ACTIVATED",
  "I AM SO BUILT FOR THIS",
  "DELULU IS THE SOLULU",
  "PUSH PUSH PUSH 🚀",
];

type LoadingPhase = 'idle' | 'loading' | 'sliding' | 'mashing' | 'done';

export default function LoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [errorIndex, setErrorIndex] = useState(-1);
  const [attempts, setAttempts] = useState(0);
  const [progress, setProgress] = useState(0);
  const [progressMsg, setProgressMsg] = useState('');
  const [phase, setPhase] = useState<LoadingPhase>('idle');
  const [shake, setShake] = useState(false);
  const [mashCount, setMashCount] = useState(0);
  const [mashLabel, setMashLabel] = useState(MASH_LABELS[0]);
  const [mashProgress, setMashProgress] = useState(99);
  const [btnBounce, setBtnBounce] = useState(false);
  const slideInterval = useRef<ReturnType<typeof setInterval> | null>(null);

  // When phase becomes 'sliding', start drifting progress backwards
  useEffect(() => {
    if (phase === 'sliding') {
      setProgressMsg('System overwhelmed. Recalibrating trauma index…');
      slideInterval.current = setInterval(() => {
        setMashProgress(prev => {
          const next = prev - (Math.random() * 1.2 + 0.3);
          return next < 72 ? 72 : next;
        });
      }, 120);
    } else {
      if (slideInterval.current) clearInterval(slideInterval.current);
    }
    return () => { if (slideInterval.current) clearInterval(slideInterval.current); };
  }, [phase]);

  const handleMash = () => {
    if (phase !== 'sliding') return;
    setBtnBounce(true);
    sounds.mash();
    setTimeout(() => setBtnBounce(false), 150);

    const next = mashCount + 1;
    setMashCount(next);
    setMashLabel(MASH_LABELS[next % MASH_LABELS.length]);

    setMashProgress(prev => {
      const boosted = prev + (3 + Math.random() * 2);
      if (boosted >= 100) {
        // Done!
        if (slideInterval.current) clearInterval(slideInterval.current);
        setPhase('done');
        setProgressMsg('Trauma quantified. Proceeding…');
        setTimeout(() => {
          document.cookie = `ministry_session=${Date.now()}_amina; path=/; max-age=86400`;
          router.push('/diagnosis');
        }, 900);
        return 100;
      }
      return boosted;
    });

    if (next % 3 === 0) setProgressMsg(
      next < 6 ? 'Detecting remaining courage… keep going' :
        next < 10 ? 'Ministry impressed. Almost there.' :
          'FINAL PUSH. You are built different.'
    );
  };

  const handleLogin = async () => {
    if (username.toLowerCase() === 'examvictim' && password === '090078601') {
      setPhase('loading');
      setProgressMsg('Verifying academic trauma...');
      setProgress(10);

      const steps = [
        { p: 25, msg: 'Cross-referencing exam failures...' },
        { p: 45, msg: 'Calculating sleep deprivation index...' },
        { p: 60, msg: 'Loading existential dread database...' },
        { p: 78, msg: 'Authenticating survivor credentials...' },
        { p: 90, msg: 'Almost there...' },
        { p: 99, msg: 'Detecting remaining trauma… please hold' },
      ];

      for (const step of steps) {
        await new Promise(r => setTimeout(r, 600 + Math.random() * 400));
        setProgress(step.p);
        setProgressMsg(step.msg);
      }

      // Stuck at 99 for 2s then start sliding
      await new Promise(r => setTimeout(r, 2000));
      setMashProgress(99);
      sounds.stuckAt99();
      setPhase('sliding');
      return;
    }

    setAttempts(prev => prev + 1);
    setErrorIndex(attempts % WRONG_ERRORS.length);
    setShake(true);
    sounds.error();
    setTimeout(() => setShake(false), 600);
  };

  const displayProgress = phase === 'sliding' || phase === 'done' ? mashProgress : progress;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 page-fade-in" style={{ background: 'var(--bg)' }}>
      {/* Top banner */}
      <div className="w-full max-w-md mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="classified-badge">Classified</span>
          <span className="mono text-xs" style={{ color: 'var(--muted)' }}>DOC-MOS/2026/AA</span>
          <span className="classified-badge">Classified</span>
        </div>
        <div style={{ borderTop: '2px solid var(--accent)', borderBottom: '2px solid var(--accent)', padding: '0.5rem 0', textAlign: 'center' }}>
          <p className="mono text-xs tracking-widest" style={{ color: 'var(--accent)' }}>MINISTRY OF STUDENT SURVIVAL</p>
          <p className="mono" style={{ fontSize: '0.6rem', color: 'var(--muted)', letterSpacing: '0.2em' }}>BUREAU OF POST-EXAMINATION AFFAIRS</p>
        </div>
      </div>

      {/* Card */}
      <div className={`ministry-card w-full max-w-md p-8 ${shake ? 'animate-bounce' : ''}`}
        style={{ boxShadow: '0 0 40px rgba(200,168,75,0.1), inset 0 0 40px rgba(0,0,0,0.3)' }}>

        <div className="text-center mb-8">
          <div className="text-5xl mb-3 float" style={{ filter: 'drop-shadow(0 0 20px rgba(200,168,75,0.5))' }}>🏛️</div>
          <h1 className="stamp-font text-2xl tracking-wider" style={{ color: 'var(--accent)' }}>SECURE ACCESS PORTAL</h1>
          <p className="mono text-xs mt-1" style={{ color: 'var(--muted)' }}>Authentication required — Level 5 Clearance</p>
        </div>

        <hr className="divider" />

        {/* Error */}
        {errorIndex >= 0 && phase === 'idle' && (
          <div className="mb-4 p-3 border border-red-800 rounded-sm" style={{ background: 'rgba(230,57,70,0.1)' }}>
            <p className="mono text-xs" style={{ color: 'var(--accent2)' }}>
              ⚠ ATTEMPT #{attempts}: {WRONG_ERRORS[errorIndex]}
            </p>
          </div>
        )}

        {attempts >= 5 && phase === 'idle' && (
          <div className="mb-4 p-3 border border-yellow-800 rounded-sm" style={{ background: 'rgba(200,168,75,0.05)' }}>
            <p className="mono text-xs" style={{ color: 'var(--accent)' }}>
              💡 HINT: Username is your name. Password is what you are.
            </p>
          </div>
        )}

        <div className="space-y-4">
          {/* Inputs — hidden while loading */}
          {phase === 'idle' && (
            <>
              <div>
                <label className="mono text-xs tracking-wider block mb-2" style={{ color: 'var(--muted)' }}>CITIZEN IDENTIFIER</label>
                <input id="username" type="text" className="ministry-input" placeholder="Enter your name..."
                  value={username} onChange={e => setUsername(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()} autoComplete="off" />
              </div>
              <div>
                <label className="mono text-xs tracking-wider block mb-2" style={{ color: 'var(--muted)' }}>TRAUMA VERIFICATION CODE</label>
                <input id="password" type="password" className="ministry-input" placeholder="••••••••"
                  value={password} onChange={e => setPassword(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleLogin()} />
              </div>
              <button id="login-btn" className="btn-ministry w-full mt-4" onClick={handleLogin}>
                Request Entry Clearance
              </button>
            </>
          )}

          {/* Progress bar — shown during loading, sliding, done */}
          {(phase === 'loading' || phase === 'sliding' || phase === 'done') && (
            <div className="mt-2">
              <div className="flex justify-between mb-1">
                <span className="mono text-xs" style={{ color: phase === 'sliding' ? 'var(--accent2)' : 'var(--muted)' }}>
                  {progressMsg}
                </span>
                <span className="mono text-xs font-bold" style={{ color: 'var(--accent)' }}>
                  {Math.round(displayProgress)}%
                </span>
              </div>
              <div className="progress-bar-track" style={{ height: '12px' }}>
                <div className="progress-bar-fill" style={{
                  width: `${displayProgress}%`,
                  background: phase === 'sliding'
                    ? 'linear-gradient(90deg, var(--accent2), #ff8844)'
                    : 'linear-gradient(90deg, var(--accent), #f0d060)',
                  transition: phase === 'sliding' ? 'width 0.12s linear' : 'width 0.5s ease',
                }} />
              </div>

              {/* Sliding backwards warning */}
              {phase === 'sliding' && (
                <p className="mono text-xs mt-2 blink" style={{ color: 'var(--accent2)' }}>
                  ⚠ SYSTEM DESTABILISING. Trauma too large to process automatically.
                </p>
              )}
            </div>
          )}

          {/* MASH BUTTON — only shown while sliding */}
          {phase === 'sliding' && (
            <div className="mt-4 text-center">
              <p className="mono text-xs mb-3" style={{ color: 'var(--muted)' }}>
                MANUAL OVERRIDE REQUIRED — mash the button to push it to 100%
              </p>
              <button
                id="mash-btn"
                onClick={handleMash}
                style={{
                  background: `linear-gradient(135deg, hsl(${mashCount * 25}, 80%, 50%), hsl(${mashCount * 25 + 60}, 80%, 40%))`,
                  color: '#fff',
                  fontFamily: 'IBM Plex Mono, monospace',
                  fontWeight: '800',
                  fontSize: '0.9rem',
                  letterSpacing: '0.05em',
                  padding: '0.9em 1.6em',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  width: '100%',
                  transform: btnBounce ? 'scale(0.94)' : 'scale(1)',
                  transition: 'transform 0.1s ease, background 0.3s ease',
                  boxShadow: `0 0 25px hsla(${mashCount * 25}, 80%, 50%, 0.5)`,
                  textTransform: 'uppercase',
                }}
              >
                {mashLabel}
              </button>
              {mashCount > 0 && (
                <p className="mono text-xs mt-2" style={{ color: 'var(--accent)' }}>
                  Mashes: {mashCount} · Ministry approval: {Math.min(100, Math.round((mashProgress - 72) / 28 * 100))}%
                </p>
              )}
            </div>
          )}

          {phase === 'done' && (
            <p className="mono text-sm text-center mt-2 font-bold" style={{ color: 'var(--stamp-green)' }}>
              ✓ SIGMA ACHIEVED. Proceeding...
            </p>
          )}
        </div>

        <hr className="divider" />
        <p className="mono text-center" style={{ fontSize: '0.6rem', color: 'var(--muted)', lineHeight: 1.8 }}>
          By proceeding you acknowledge Form 12-C (Post-Exam Distress Declaration).<br />
          Unauthorized access will result in additional assignments.
        </p>
      </div>

      <p className="mono mt-6 text-center" style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>
        MINISTRY OF STUDENT SURVIVAL · EST. EXAM SEASON 2026 · ALL GRIEF RESERVED
      </p>
    </div>
  );
}
