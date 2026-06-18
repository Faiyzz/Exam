'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { sounds } from '@/lib/sounds';

type Phase = 'arriving' | 'seal' | 'unlocking' | 'breach_alert' | 'breach_game' | 'letter' | 'certificate';

const REQUIRED_PAGES = ['diagnosis', 'dashboard', 'aminagpt', 'boss-fight', 'netflix', 'linkedin', 'predictor'];

const BreachGame = ({ onWin }: { onWin: () => void }) => {
  const [playerX, setPlayerX] = useState(50);
  const playerXRef = useRef(50);
  const [phase, setPhase] = useState<'wave' | 'boss_intro' | 'boss' | 'game_over'>('wave');
  const [renderCounter, setRenderCounter] = useState(0);
  const checkpointRef = useRef<'wave' | 'boss'>('wave');
  
  const stateRef = useRef({
    projectiles: [] as {id: number, x: number, y: number}[],
    enemyProjectiles: [] as {id: number, x: number, y: number, type: string}[],
    professors: [] as {id: number, x: number, y: number, hp: number}[],
    powerups: [] as {id: number, x: number, y: number, type: string}[],
    boss: null as {hp: number, x: number, y: number} | null,
    kills: 0,
    phase: 'wave' as 'wave' | 'boss_intro' | 'boss' | 'game_over'
  });

  const gameAreaRef = useRef<HTMLDivElement>(null);
  
  const handleMouseMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!gameAreaRef.current) return;
    const rect = gameAreaRef.current.getBoundingClientRect();
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const x = ((clientX - rect.left) / rect.width) * 100;
    const newX = Math.max(5, Math.min(95, x));
    setPlayerX(newX);
    playerXRef.current = newX;
  };

  const handleFire = () => {
    if (stateRef.current.phase === 'game_over') return;
    try { sounds.tick(); } catch(e) {}
    stateRef.current.projectiles.push({ id: Math.random(), x: playerXRef.current, y: 90 });
  };

  const retry = () => {
    const isBossCp = checkpointRef.current === 'boss';
    stateRef.current = {
      projectiles: [],
      enemyProjectiles: [],
      professors: [],
      powerups: [],
      boss: isBossCp ? { hp: 50, x: 50, y: 20 } : null,
      kills: isBossCp ? 10 : 0,
      phase: isBossCp ? 'boss' : 'wave'
    };
    setPhase(isBossCp ? 'boss' : 'wave');
  };

  useEffect(() => {
    let lastTime = performance.now();
    let spawnTimer = 0;
    let animationFrameId: number;

    const loop = (time: number) => {
       const deltaTime = Math.min(time - lastTime, 50);
       lastTime = time;
       const s = stateRef.current;

       if (s.phase !== 'game_over') {
         // Move entities
         s.projectiles = s.projectiles.map(p => ({ ...p, y: p.y - deltaTime * 0.15 })).filter(p => p.y > -10);
         s.enemyProjectiles = s.enemyProjectiles.map(p => ({ ...p, y: p.y + deltaTime * 0.08 })).filter(p => p.y < 110);
         s.professors = s.professors.map(p => ({ ...p, y: p.y + deltaTime * 0.03 })).filter(p => p.y < 110);
         s.powerups = s.powerups.map(p => ({ ...p, y: p.y + deltaTime * 0.05 })).filter(p => p.y < 110);

         // Professors shoot randomly
         s.professors.forEach(p => {
            if (Math.random() < 0.003) {
               s.enemyProjectiles.push({ id: Math.random(), x: p.x, y: p.y, type: '📝' });
            }
         });

         if (s.phase === 'wave') {
           spawnTimer += deltaTime;
           if (spawnTimer > 1000) {
              spawnTimer = 0;
              s.professors.push({ id: Math.random(), x: Math.random()*80 + 10, y: -10, hp: 1 });
           }

           if (s.kills >= 10 && s.phase === 'wave') {
              s.phase = 'boss_intro';
              setPhase('boss_intro');
              checkpointRef.current = 'boss'; // Set checkpoint
              s.professors = []; 
              s.enemyProjectiles = []; 
              setTimeout(() => {
                 if (stateRef.current.phase === 'boss_intro') {
                   s.phase = 'boss';
                   setPhase('boss');
                   s.boss = { hp: 50, x: 50, y: 20 };
                 }
              }, 2000);
           }
         }

         if (s.phase === 'boss' && s.boss) {
            s.boss.x = 50 + Math.sin(time / 500) * 40;
            
            // Boss shoots (Reduced fire rate for easier dodging)
            if (Math.random() < 0.03) {
               s.enemyProjectiles.push({ id: Math.random(), x: s.boss.x, y: s.boss.y, type: '📑' });
            }
            if (Math.random() < 0.01) {
               s.enemyProjectiles.push({ id: Math.random(), x: s.boss.x - 15, y: s.boss.y, type: '📜' });
               s.enemyProjectiles.push({ id: Math.random(), x: s.boss.x + 15, y: s.boss.y, type: '📜' });
            }

            // Spawn powerup (ChatGPT Missile)
            if (s.powerups.length === 0 && s.boss.hp > 25 && Math.random() < 0.005) {
               s.powerups.push({ id: Math.random(), x: Math.random() * 80 + 10, y: -10, type: '🚀' });
            }
         }

         // Collision logic (proj vs enemies)
         for (let i = s.projectiles.length - 1; i >= 0; i--) {
            let hit = false;
            for (let j = s.professors.length - 1; j >= 0; j--) {
               const proj = s.projectiles[i];
               const prof = s.professors[j];
               if (proj && prof) {
                 const dx = proj.x - prof.x;
                 const dy = proj.y - prof.y;
                 if (Math.abs(dx) < 8 && Math.abs(dy) < 8) {
                    s.professors.splice(j, 1);
                    hit = true;
                    s.kills++;
                    break;
                 }
               }
            }
            if (!hit && s.boss && s.phase === 'boss') {
               const proj = s.projectiles[i];
               const dx = proj.x - s.boss.x;
               const dy = proj.y - s.boss.y;
               if (Math.abs(dx) < 15 && Math.abs(dy) < 15) {
                  s.boss.hp -= 1;
                  hit = true;
                  if (s.boss.hp <= 0) {
                     s.boss = null;
                     s.enemyProjectiles = [];
                     s.powerups = [];
                     try { sounds.win(); } catch(e) {}
                     onWin();
                  }
               }
            }
            if (hit) {
               s.projectiles.splice(i, 1);
            }
         }

         // Collision logic (Player vs Enemy Projectiles & Powerups)
         const px = playerXRef.current;
         const py = 95; // Approximate player y

         // Powerups
         for (let i = s.powerups.length - 1; i >= 0; i--) {
            const pw = s.powerups[i];
            if (Math.abs(pw.x - px) < 8 && Math.abs(pw.y - py) < 8) {
               s.powerups.splice(i, 1);
               if (s.boss && s.phase === 'boss') {
                  s.boss.hp -= 25; // ChatGPT Missile deals 25 damage!
                  try { sounds.win(); } catch(e) {} // Play loud sound
                  if (s.boss.hp <= 0) {
                     s.boss = null;
                     s.enemyProjectiles = [];
                     onWin();
                  }
               }
            }
         }

         // Enemy projectiles
         for (let i = 0; i < s.enemyProjectiles.length; i++) {
            const ep = s.enemyProjectiles[i];
            const dx = ep.x - px;
            const dy = ep.y - py;
            if (Math.abs(dx) < 5 && Math.abs(dy) < 5) {
               s.phase = 'game_over';
               setPhase('game_over');
               try { sounds.error(); } catch(e) {}
               break;
            }
         }
       }

       setRenderCounter(c => c + 1);
       animationFrameId = requestAnimationFrame(loop);
    };

    animationFrameId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animationFrameId);
  }, [onWin]);

  const s = stateRef.current;

  return (
    <div className="min-h-screen bg-[#050000] flex flex-col items-center justify-center p-4 cursor-crosshair select-none relative"
         onMouseMove={handleMouseMove} onTouchMove={handleMouseMove} onClick={handleFire}>
      
      <div className="absolute top-8 text-center w-full pointer-events-none z-20">
        {s.phase === 'wave' && (
           <h2 className="stamp-font text-2xl md:text-4xl text-red-500 blink">DEFEND YOURSELF: {s.kills}/10</h2>
        )}
        {s.phase === 'boss_intro' && (
           <h2 className="stamp-font text-3xl md:text-5xl text-red-600 animate-pulse bg-black/50 inline-block p-4 rounded">WARNING: FINAL EXAMINER APPROACHING</h2>
        )}
        {s.phase === 'boss' && s.boss && (
           <div className="bg-black/50 inline-block p-4 rounded relative">
             <h2 className="stamp-font text-3xl text-red-500 mb-2">FINAL EXAMINER</h2>
             <div className="w-64 mx-auto bg-gray-800 h-4 border-2 border-red-900">
               <div className="bg-red-500 h-full transition-all" style={{ width: `${Math.max(0, s.boss.hp / 50) * 100}%` }}></div>
             </div>
             <p className="mono text-white mt-2 blink text-xs md:text-sm">DODGE THE EXAMS & SHOOT!</p>
             <p className="mono text-yellow-400 mt-2 text-xs md:text-sm animate-pulse drop-shadow-[0_0_5px_rgba(255,255,0,0.8)]">
               ⚠ Take help from ChatGPT! Look for the missile 🚀
             </p>
           </div>
        )}
      </div>

      {s.phase === 'game_over' && (
         <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-50 p-4">
           <h1 className="stamp-font text-5xl md:text-7xl text-red-600 mb-4 blink">FAILED THE EXAM</h1>
           <p className="mono text-white mb-8">You were overwhelmed by the syllabus.</p>
           <button className="btn-danger text-xl px-12 py-4 shadow-[0_0_30px_rgba(255,0,0,0.6)] hover:scale-110 transition-transform"
                   onClick={(e) => { e.stopPropagation(); retry(); }}>
             RETAKE EXAM ↺
           </button>
         </div>
      )}

      <div ref={gameAreaRef} className="relative w-full max-w-3xl h-[70vh] border-x-4 border-y-2 border-red-900 overflow-hidden bg-black/80"
           style={{ boxShadow: 'inset 0 0 50px rgba(255,0,0,0.2)' }}>
        
        {/* Projectiles */}
        {s.projectiles.map(p => (
           <div key={p.id} className="absolute text-xl md:text-2xl transform -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_10px_rgba(76,201,240,0.8)]"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}>
             🥫
           </div>
        ))}

        {/* Enemy Projectiles */}
        {s.enemyProjectiles.map(p => (
           <div key={p.id} className="absolute text-2xl md:text-3xl transform -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_10px_rgba(255,0,0,0.8)]"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}>
             {p.type}
           </div>
        ))}

        {/* Powerups */}
        {s.powerups.map(p => (
           <div key={p.id} className="absolute text-3xl md:text-4xl transform -translate-x-1/2 -translate-y-1/2 drop-shadow-[0_0_20px_rgba(255,255,0,0.8)] animate-pulse"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}>
             {p.type}
           </div>
        ))}

        {/* Professors */}
        {s.professors.map(p => (
           <div key={p.id} className="absolute text-4xl md:text-5xl transform -translate-x-1/2 -translate-y-1/2"
                style={{ left: `${p.x}%`, top: `${p.y}%` }}>
             👨‍🏫
           </div>
        ))}

        {/* Boss */}
        {s.phase === 'boss' && s.boss && (
           <div className="absolute text-8xl md:text-9xl transform -translate-x-1/2 -translate-y-1/2 animate-bounce"
                style={{ left: `${s.boss.x}%`, top: `${s.boss.y}%`, filter: 'drop-shadow(0 0 20px rgba(255,0,0,0.5))' }}>
             👹
           </div>
        )}

        {/* Player */}
        <div className="absolute bottom-4 text-5xl md:text-6xl transform -translate-x-1/2 transition-transform"
             style={{ left: `${playerX}%` }}>
          👩‍🎓
        </div>
      </div>
    </div>
  );
};

export default function GiftPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>('arriving');
  const [completedPages, setCompletedPages] = useState<string[]>([]);
  const [progress, setProgress] = useState(0);
  const [confettiDone, setConfettiDone] = useState(false);
  const confettiRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    // Check completed pages from cookie / local storage
    const stored = localStorage.getItem('ministry_completed') || '';
    const pages = stored ? stored.split(',') : [];
    // Also add all pages as done for gift reveal
    const allPages = [...new Set([...pages, ...REQUIRED_PAGES])];
    setCompletedPages(allPages);

    // Mark gift page
    const sid = document.cookie.match(/ministry_session=([^;]+)/)?.[1] || 'anon';
    fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: sid, page: 'gift' }) });

    // Animate arriving phase
    setTimeout(() => setPhase('seal'), 1500);
  }, []);

  // Confetti burst
  const fireConfetti = async () => {
    const confetti = (await import('canvas-confetti')).default;
    const duration = 4000;
    const end = Date.now() + duration;
    const colors = ['#c8a84b', '#f0d060', '#ffffff', '#4cc9f0', '#e63946'];

    const frame = () => {
      confetti({ particleCount: 6, angle: 60, spread: 55, origin: { x: 0 }, colors });
      confetti({ particleCount: 6, angle: 120, spread: 55, origin: { x: 1 }, colors });
      if (Date.now() < end) requestAnimationFrame(frame);
      else setConfettiDone(true);
    };
    frame();
  };

  const handleUnlock = async () => {
    setPhase('unlocking');
    await new Promise(r => setTimeout(r, 800));
    setProgress(20); await new Promise(r => setTimeout(r, 500));
    setProgress(50); await new Promise(r => setTimeout(r, 600));
    setProgress(80); await new Promise(r => setTimeout(r, 400));
    
    // Trigger Breach
    try { sounds.error(); sounds.lmsAlarm(); } catch(e) {}
    setPhase('breach_alert');
  };

  // PHASE: Arriving
  if (phase === 'arriving') return (
    <div className="min-h-screen flex items-center justify-center page-fade-in" style={{ background: 'var(--bg)' }}>
      <div className="text-center">
        <div className="text-6xl mb-4 float">🏛️</div>
        <p className="mono text-lg tracking-widest" style={{ color: 'var(--accent)' }}>MINISTRY OF STUDENT SURVIVAL</p>
        <p className="mono text-sm mt-2 blink" style={{ color: 'var(--muted)' }}>Verifying survivor status...</p>
      </div>
    </div>
  );

  // PHASE: Seal
  if (phase === 'seal') return (
    <div className="min-h-screen flex items-center justify-center p-4 page-fade-in" style={{ background: 'var(--bg)' }}>
      <div className="text-center max-w-lg">
        {/* Big animated seal */}
        <div className="relative inline-block mb-8">
          <div className="text-9xl float" style={{ filter: 'drop-shadow(0 0 40px rgba(200,168,75,0.6))' }}>🏛️</div>
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 whitespace-nowrap">
            <div className="stamp stamp-gold" style={{ transform: 'rotate(-5deg)' }}>Survivor Verified</div>
          </div>
        </div>

        <div className="mt-10 mb-8">
          <p className="stamp-font text-3xl tracking-wide mb-3" style={{ color: 'var(--accent)' }}>
            YOU HAVE SURVIVED
          </p>
          <p className="stamp-font text-xl" style={{ color: 'var(--muted)' }}>
            THE MINISTRY.
          </p>
        </div>

        <div className="ministry-card p-6 mb-8 text-left" style={{ border: '1px solid var(--accent)' }}>
          <p className="mono text-xs mb-3" style={{ color: 'var(--muted)' }}>COMPLETED MODULES:</p>
          <div className="space-y-2">
            {REQUIRED_PAGES.map((page, i) => (
              <div key={i} className="flex items-center gap-3">
                <span style={{ color: 'var(--stamp-green)' }}>✓</span>
                <span className="mono text-xs" style={{ color: 'var(--text)' }}>
                  {page.replace('-', ' ').toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Locked gift box */}
        <div className="relative inline-block mb-8">
          <div className="text-8xl" style={{ filter: 'drop-shadow(0 0 30px rgba(200,168,75,0.4))' }}>🎁</div>
          <div className="absolute top-0 right-0 text-2xl">🔒</div>
        </div>

        <p className="mono text-sm mb-6" style={{ color: 'var(--muted)' }}>
          A classified dispatch awaits. Clearance required: <span style={{ color: 'var(--accent)' }}>SURVIVOR</span>
        </p>

        <button id="unlock-gift-btn" className="btn-ministry" onClick={handleUnlock}
          style={{ animation: 'pulse-gold 2s infinite', fontSize: '1rem', padding: '1em 2em' }}>
          🔓 Open the Gift
        </button>
      </div>
    </div>
  );

  // PHASE: Unlocking (shown momentarily before letter)
  if (phase === 'unlocking') return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg)' }}>
      <div className="text-center">
        <div className="text-6xl mb-4 float">🎁</div>
        <p className="mono text-lg" style={{ color: 'var(--accent)' }}>Unsealing dispatch...</p>
        <div className="w-64 mx-auto mt-4">
          <div className="progress-bar-track" style={{ height: '10px' }}>
            <div className="progress-bar-fill" style={{ width: `${progress}%` }} />
          </div>
        </div>
        <p className="mono text-sm mt-2 blink" style={{ color: 'var(--muted)' }}>{progress}%</p>
      </div>
    </div>
  );

  // PHASE: Breach Alert
  if (phase === 'breach_alert') return (
    <div className="min-h-screen bg-black flex flex-col items-center justify-center p-4 red-alert page-fade-in">
      <div className="text-center">
        <div className="text-8xl mb-8 animate-pulse">🚨</div>
        <h1 className="stamp-font text-5xl md:text-7xl text-red-600 mb-4 blink">SECURITY BREACH</h1>
        <p className="mono text-lg md:text-xl text-red-400 mb-8 max-w-lg mx-auto">
          THE PROFESSORS HAVE FOUND YOU. THEY ARE DEMANDING MORE ASSIGNMENTS.
        </p>
        <p className="mono text-xl md:text-2xl text-white mb-12">Will you fight to live another day?</p>
        <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
          <button className="btn-danger text-xl px-12 py-4 shadow-[0_0_30px_rgba(255,0,0,0.6)] hover:scale-110 transition-transform"
                  onClick={() => { try { sounds.click(); } catch(e) {} setPhase('breach_game'); }}>
            HELL YEAH 🔫
          </button>
        </div>
      </div>
    </div>
  );

  // PHASE: Breach Game
  if (phase === 'breach_game') return (
    <BreachGame onWin={async () => {
       setProgress(100);
       setPhase('letter');
       await fireConfetti();
    }} />
  );

  // PHASE: Letter (THE REAL GIFT)
  if (phase === 'letter' || phase === 'certificate') return (
    <div className="min-h-screen page-fade-in" style={{ background: 'var(--bg)' }}>
      <div className="max-w-6xl mx-auto p-6">
        {/* Two column layout */}
        <div className="flex flex-col lg:flex-row gap-6 items-start">

          {/* ── LEFT COLUMN: letter + certificate ── */}
          <div className="flex-1 min-w-0">

        {/* Top classified header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-4 mb-4">
            <div className="stamp stamp-red">Declassified</div>
            <div className="stamp stamp-gold">For: Amina Only</div>
          </div>
          <div style={{ borderTop: '3px double var(--accent)', borderBottom: '3px double var(--accent)', padding: '0.75rem 0' }}>
            <p className="mono tracking-widest text-sm" style={{ color: 'var(--accent)' }}>
              MINISTRY OF STUDENT SURVIVAL
            </p>
            <p className="mono" style={{ fontSize: '0.65rem', color: 'var(--muted)', letterSpacing: '0.3em' }}>
              BUREAU OF PEOPLE WHO ACTUALLY CARE
            </p>
          </div>
        </div>

        {/* The Letter */}
        <div className="ministry-card p-8 mb-6" style={{
          border: '2px solid var(--accent)',
          boxShadow: '0 0 60px rgba(200,168,75,0.2), inset 0 0 60px rgba(0,0,0,0.3)',
          background: 'linear-gradient(135deg, #111118, #0f0f1a)',
          fontFamily: 'Special Elite, cursive',
        }}>
          {/* Watermark */}
          <div style={{
            position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%) rotate(-20deg)',
            fontSize: '8rem', opacity: 0.04, userSelect: 'none', pointerEvents: 'none',
            color: 'var(--accent)', fontFamily: 'Special Elite, cursive', whiteSpace: 'nowrap'
          }}>
            SURVIVOR
          </div>

          <div className="relative z-10">
            <p className="mono text-xs mb-6" style={{ color: 'var(--muted)' }}>
              REF: MOS/2026/AMINA/CLASSIFIED<br />
              DATE: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })}<br />
              CLASSIFICATION: FOR AMINA'S EYES ONLY
            </p>

            <p className="text-lg mb-4" style={{ color: 'var(--accent)', letterSpacing: '0.05em' }}>
              SUBJECT: Official Recognition of Surviving What Most People Couldn't
            </p>

            <hr className="divider" />

            <div className="space-y-4 text-sm" style={{ color: 'var(--text)', lineHeight: 2 }}>
              <p>
                Dear Amina,
              </p>
              <p>
                You just survived the hardest semester. Not the easiest one, not a normal one — 
                the <em style={{ color: 'var(--accent)' }}>hard</em> one. And you made it through.
              </p>
              <p>
                The Ministry has reviewed your file. The late nights, the unreasonable deadlines, 
                the exams that felt impossible, the moments where you weren't sure you'd make it — 
                all documented. All acknowledged. All <span style={{ color: 'var(--accent)' }}>officially counted.</span>
              </p>
              <p>
                This is your official certificate of being genuinely impressive.
              </p>
              <p>
                Not impressive in a "she's doing okay" way. Impressive in the actual sense: 
                you showed up, you did the work, and you got through it. 
                That's not nothing. That's <em style={{ color: 'var(--accent)' }}>everything.</em>
              </p>
              <p>
                The Ministry orders the following, effective immediately:
              </p>
              <ul className="mono text-xs space-y-1 ml-4" style={{ color: 'var(--accent3)', listStyle: 'none' }}>
                <li>→ Sleep. Actual sleep. 14 hours if necessary.</li>
                <li>→ Eat something good. On a plate. With intent.</li>
                <li>→ Stop replaying that one exam question.</li>
                <li>→ Accept that you did well — because you did.</li>
                <li>→ Know that someone is proud of you. Genuinely.</li>
              </ul>
              <p>
                The joke was the wrapper. This is the actual message:
              </p>
              <p className="text-center stamp-font text-xl py-4" style={{ color: 'var(--accent)', letterSpacing: '0.1em' }}>
                You are genuinely impressive.<br />
                Sleep now.
              </p>
              <p>
                With official Ministry sincerity,
              </p>
              <p className="stamp-font" style={{ color: 'var(--accent)', fontSize: '1.1rem' }}>
                The Bureau of People Who Actually Care
              </p>
              <p className="mono text-xs" style={{ color: 'var(--muted)' }}>
                (and the one person who made this whole ridiculous website)
              </p>
            </div>

            <hr className="divider" />

            <div className="flex justify-between items-end mt-4">
              <div>
                <div className="stamp stamp-green mb-2" style={{ transform: 'rotate(-12deg)', display: 'inline-block' }}>
                  APPROVED
                </div>
              </div>
              <div className="text-right">
                <p className="mono text-xs" style={{ color: 'var(--muted)' }}>Official Seal of the</p>
                <p className="mono text-xs" style={{ color: 'var(--accent)' }}>Ministry of Student Survival</p>
                <div className="text-4xl mt-2">🏛️</div>
              </div>
            </div>
          </div>
        </div>

        {/* Certificate button */}
        {phase === 'letter' && (
          <div className="text-center">
            <button
              id="show-certificate-btn"
              className="btn-ministry"
              style={{ animation: 'pulse-gold 2s infinite' }}
              onClick={() => setPhase('certificate')}
            >
              🎓 Claim Your Official Certificate
            </button>
          </div>
        )}

        {/* Certificate */}
        {phase === 'certificate' && (
          <div id="printable-certificate" className="ministry-card p-8 text-center mt-6" style={{
            border: '4px double var(--accent)',
            background: 'linear-gradient(135deg, #0f0d08, #1a150a)',
            boxShadow: '0 0 80px rgba(200,168,75,0.3)',
          }}>
            <div className="text-5xl mb-4 float">🏆</div>
            <p className="mono text-xs tracking-widest mb-2" style={{ color: 'var(--muted)' }}>
              MINISTRY OF STUDENT SURVIVAL
            </p>
            <p className="mono text-xs mb-4" style={{ color: 'var(--muted)', letterSpacing: '0.2em' }}>
              HEREBY CERTIFIES THAT
            </p>
            <h2 className="stamp-font text-4xl mb-4" style={{ color: 'var(--accent)', textShadow: '0 0 20px rgba(200,168,75,0.5)' }}>
              Amina A.
            </h2>
            <p className="stamp-font text-xl mb-2" style={{ color: 'var(--text)' }}>
              Has Officially Survived
            </p>
            <p className="stamp-font text-2xl mb-6" style={{ color: 'var(--accent)' }}>
              The Ministry of Student Survival
            </p>

            <div className="flex justify-center gap-6 mb-6">
              <div className="stamp stamp-red" style={{ transform: 'rotate(-8deg)' }}>Certified</div>
              <div className="stamp stamp-gold" style={{ transform: 'rotate(5deg)' }}>Legendary</div>
              <div className="stamp stamp-green" style={{ transform: 'rotate(-3deg)' }}>Survived</div>
            </div>

            <p className="mono text-xs" style={{ color: 'var(--muted)' }}>
              Issued: {new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' })} · 
              Certificate No: MOS-2026-AMINA-001 · 
              This certificate is legally binding in all parallel universes.
            </p>

            <div className="mt-8 pt-6" style={{ borderTop: '1px solid var(--border)' }}>
              <p className="mono text-sm" style={{ color: 'var(--accent)' }}>
                🎉 You made it. Now go rest.
              </p>
              <div className="flex gap-3 justify-center mt-4">
                <button className="btn-ghost" onClick={() => router.push('/dashboard')}>
                  ← Back to Dashboard
                </button>
                <button className="btn-ministry" onClick={() => window.print()}>
                  🖨️ Print Certificate
                </button>
              </div>
            </div>
          </div>
        )}
          </div>{/* end left column */}

          {/* ── RIGHT COLUMN: K-drama recovery watchlist ── */}
          <div className="lg:w-80 w-full shrink-0">

            {/* Recovery Watchlist */}
            <div className="ministry-card p-5 mb-4" style={{ border: '1px solid var(--accent)', position: 'sticky', top: '24px' }}>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xl">📺</span>
                <div>
                  <p className="mono text-xs tracking-widest" style={{ color: 'var(--accent)' }}>MINISTRY PRESCRIPTION</p>
                  <p className="mono" style={{ fontSize: '0.6rem', color: 'var(--muted)' }}>Form 99-K: Post-Exam K-Drama Protocol</p>
                </div>
              </div>
              <p className="mono text-xs mb-4" style={{ color: 'var(--muted)', lineHeight: 1.7 }}>
                The Bureau of Cultural Recovery has assessed your trauma level and<br />
                <span style={{ color: 'var(--accent2)' }}>MANDATES</span> the following viewing schedule.
                Non-compliance is not an option.
              </p>

              {/* Show 1: From */}
              <div className="p-4 rounded-sm mb-3" style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
                <div className="flex items-start gap-3">
                  <div className="text-3xl shrink-0">🌌</div>
                  <div>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="mono text-sm font-bold" style={{ color: 'var(--text)' }}>FROM</p>
                      <span className="classified-badge" style={{ fontSize: '0.55rem' }}>PRESCRIBED</span>
                    </div>
                    <p className="mono" style={{ fontSize: '0.65rem', color: 'var(--accent3)' }}>Thriller · Mystery · Existential Dread</p>
                    <p className="mono mt-2" style={{ fontSize: '0.65rem', color: 'var(--muted)', lineHeight: 1.7 }}>
                      A town you can't leave. Sound familiar? It's your exam hall, but make it supernatural.
                      Guaranteed to make your actual problems feel manageable by comparison. ★★★★★
                    </p>
                    <p className="mono mt-1" style={{ fontSize: '0.6rem', color: 'var(--accent)' }}>
                      Ministry Note: You survived exams. You can survive this.
                    </p>
                  </div>
                </div>
              </div>

              {/* Show 2: Bloodhounds */}
              <div className="p-4 rounded-sm mb-3" style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
                <div className="flex items-start gap-3">
                  <div className="text-3xl shrink-0">🐕</div>
                  <div>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="mono text-sm font-bold" style={{ color: 'var(--text)' }}>BLOODHOUNDS</p>
                      <span className="classified-badge" style={{ fontSize: '0.55rem', background: 'var(--stamp-green)' }}>HOT</span>
                    </div>
                    <p className="mono" style={{ fontSize: '0.65rem', color: 'var(--accent3)' }}>Action · Crime · Two Men with Fists</p>
                    <p className="mono mt-2" style={{ fontSize: '0.65rem', color: 'var(--muted)', lineHeight: 1.7 }}>
                      Men fight loan sharks with their hands. No calculators, no rubrics, no LMS.
                      Pure catharsis. The Ministry prescribes watching this after every exam season.
                    </p>
                    <p className="mono mt-1" style={{ fontSize: '0.6rem', color: 'var(--accent)' }}>
                      Ministry Note: Watching this counts as cardio.
                    </p>
                  </div>
                </div>
              </div>

              {/* Show 3: Funny fake one */}
              <div className="p-4 rounded-sm mb-4" style={{ background: 'var(--surface2)', border: '1px dashed var(--accent2)' }}>
                <div className="flex items-start gap-3">
                  <div className="text-3xl shrink-0">📝</div>
                  <div>
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <p className="mono text-sm font-bold" style={{ color: 'var(--text)' }}>THE LAST EXAM</p>
                      <span className="classified-badge" style={{ fontSize: '0.55rem', background: 'var(--accent2)' }}>DO NOT WATCH</span>
                    </div>
                    <p className="mono" style={{ fontSize: '0.65rem', color: 'var(--accent3)' }}>Horror · Drama · 47-Episode Spiral</p>
                    <p className="mono mt-2" style={{ fontSize: '0.65rem', color: 'var(--muted)', lineHeight: 1.7 }}>
                      A student who opens LMS after graduation "just to check."
                      Classified as psychological horror. Season 3 ends with her recalculating
                      her GPA for a degree she already received. Critics called it "deeply upsetting."
                    </p>
                    <p className="mono mt-1" style={{ fontSize: '0.6rem', color: 'var(--accent2)' }}>
                      ⚠ Ministry Warning: This show is not real. Please do not become the protagonist.
                    </p>
                  </div>
                </div>
              </div>

              {/* Viewing order stamp */}
              <div className="text-center">
                <div className="stamp stamp-gold" style={{ transform: 'rotate(-3deg)', display: 'inline-block', fontSize: '0.75rem' }}>
                  Officially Prescribed
                </div>
                <p className="mono mt-3" style={{ fontSize: '0.6rem', color: 'var(--muted)', lineHeight: 1.7 }}>
                  Recommended order: FROM → BLOODHOUNDS → sleep.<br />
                  Do not open LMS between episodes.<br />
                  This is a medical directive.
                </p>
              </div>
            </div>

            {/* Fun side card */}
            <div className="ministry-card p-4 text-center" style={{ border: '1px solid var(--border)' }}>
              <p className="mono text-xs mb-2" style={{ color: 'var(--muted)' }}>MINISTRY FUN FACT</p>
              <p className="mono text-xs" style={{ color: 'var(--accent)', lineHeight: 1.8 }}>
                You answered 10 questions in the diagnostic quiz.<br />
                The NO button escaped {5} times before giving up.<br />
                The wheel landed on "Sleep 14 Hours" every time.<br />
                <span style={{ color: 'var(--stamp-green)' }}>None of this was a coincidence.</span>
              </p>
            </div>
          </div>{/* end right column */}

        </div>{/* end flex row */}

        <div className="mt-8 text-center no-print">
          <button className="btn-ministry px-8 py-3 text-lg" onClick={() => router.push('/dashboard')}>
            Return to Dashboard ➔
          </button>
        </div>
      </div>
    </div>
  );

  return null;
}
