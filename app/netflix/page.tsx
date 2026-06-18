'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { sounds } from '@/lib/sounds';

const SYMBOLS = ['F', 'D-', 'C+', 'Tears', '😭', '💀', 'A+', 'Sleep', 'Coffee'];

const RIGGED_RESULTS = [
  ['F', '💀', 'F'],
  ['Sleep', 'Tears', 'D-'],
  ['C+', '😭', '💀'],
  ['A+', 'A+', 'F'], // Ooof, so close
  ['Probation', '💀', '😭']
];

const MESSAGES = [
  "Oof. Your ancestors felt that.",
  "Imagine paying tuition for this.",
  "Maybe drop out and become an influencer?",
  "Ooooh so close! Just kidding, it wasn't close.",
  "Your GPA is currently crying in a corner."
];

export default function CasinoPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<'playing' | 'broken'>('playing');
  const [slots, setSlots] = useState(['❓', '❓', '❓']);
  const [spinning, setSpinning] = useState(false);
  const [spins, setSpins] = useState(0);
  const [message, setMessage] = useState('PULL THE LEVER to win back your GPA.');

  useEffect(() => {
    // Record page visit
    const sid = document.cookie.match(/ministry_session=([^;]+)/)?.[1] || 'anon';
    fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: sid, page: 'netflix' }) });
  }, []);

  const pullLever = async () => {
    if (spinning || phase === 'broken') return;
    setSpinning(true);
    try { sounds.click(); } catch(e) {}
    setMessage('Spinning your future...');
    
    let count = 0;
    const interval = setInterval(() => {
      setSlots([
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
        SYMBOLS[Math.floor(Math.random() * SYMBOLS.length)],
      ]);
      try { sounds.tick(); } catch(e) {}
      count++;

      if (count > 20) {
        clearInterval(interval);
        setSpinning(false);
        const newSpins = spins + 1;
        setSpins(newSpins);
        
        const riggedResult = RIGGED_RESULTS[(newSpins - 1) % RIGGED_RESULTS.length];
        setSlots(riggedResult);

        if (newSpins >= 5) {
           setMessage("CRITICAL ERROR: MACHINE BROKEN DUE TO EXCESSIVE TRAUMA.");
           try { sounds.error(); sounds.lmsAlarm(); } catch(e) {}
           setPhase('broken');
        } else {
           setMessage(MESSAGES[(newSpins - 1) % MESSAGES.length]);
           try { sounds.error(); } catch(e) {}
        }
      }
    }, 100);
  };

  return (
    <div className="min-h-screen p-4 flex flex-col items-center justify-center page-fade-in" style={{ background: 'var(--bg)' }}>
      
      <div className="text-center mb-10 max-w-2xl">
        <div className="text-6xl mb-4 float" style={{ filter: 'drop-shadow(0 0 20px rgba(230,57,70,0.5))' }}>🎰</div>
        <h1 className="stamp-font text-3xl md:text-5xl mb-2" style={{ color: 'var(--accent)' }}>THE GRADE CASINO</h1>
        <p className="mono text-sm md:text-base mb-2" style={{ color: 'var(--muted)' }}>Ministry Protocol: 777 // Gambling your tears away since 2026.</p>
        <p className="mono text-lg font-bold mt-6 blink" style={{ color: 'var(--text)' }}>{message}</p>
      </div>

      <div className="ministry-card p-8 md:p-12 mb-12 border-4" style={{ borderColor: phase === 'broken' ? 'var(--stamp-red)' : 'var(--accent)', background: '#0a0a0a', boxShadow: phase === 'broken' ? '0 0 40px rgba(230,57,70,0.4)' : '0 0 30px rgba(200,168,75,0.2)' }}>
        
        {/* The Slots */}
        <div className="flex gap-4 md:gap-8 justify-center items-center mb-8">
          {slots.map((s, i) => (
            <div key={i} className="w-24 h-32 md:w-32 md:h-40 bg-black border-2 border-gray-800 rounded-lg flex items-center justify-center text-4xl md:text-5xl overflow-hidden relative"
                 style={{ boxShadow: 'inset 0 0 20px rgba(0,0,0,1)' }}>
              <div className={`transition-transform duration-100 ${spinning ? 'animate-bounce' : ''}`}>
                {s}
              </div>
            </div>
          ))}
        </div>

        {/* The Controls */}
        <div className="text-center">
          {phase === 'playing' ? (
            <button 
              onClick={pullLever}
              disabled={spinning}
              className={`btn-ministry text-2xl py-4 px-12 transition-all ${spinning ? 'opacity-50 grayscale' : 'hover:scale-105'}`}
              style={{ boxShadow: spinning ? 'none' : '0 0 20px rgba(200,168,75,0.4)' }}>
              {spinning ? 'SPINNING...' : '🎰 PULL LEVER 🎰'}
            </button>
          ) : (
            <div className="space-y-6 animate-fade-in">
              <div className="stamp stamp-red text-2xl inline-block" style={{ transform: 'rotate(-5deg)' }}>
                BANKRUPT
              </div>
              <p className="mono text-sm" style={{ color: 'var(--muted)' }}>You have no remaining braincells to gamble.</p>
              <button onClick={() => { try { sounds.click(); } catch(e){} router.push('/linkedin'); }} className="btn-ministry py-3 px-8 text-xl animate-pulse">
                Take Pity Pass & Leave 🚶‍♂️
              </button>
            </div>
          )}
        </div>
      </div>

      <div className="absolute bottom-4 left-4 mono text-xs opacity-50" style={{ color: 'var(--muted)' }}>
        SPINS: {spins}/5
      </div>
    </div>
  );
}
