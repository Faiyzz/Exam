'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

const OUTCOMES = [
  { label: 'Sleep 14 Hours', color: '#4cc9f0', icon: '😴', message: 'The wheel has spoken. Ministry approved. Mandatory.' },
  { label: 'Sleep 14 Hours', color: '#c8a84b', icon: '🛌', message: 'Again. The wheel is very clear about this.' },
  { label: 'Sleep 14 Hours', color: '#e63946', icon: '💤', message: 'The Ministry has consulted the oracle. Sleep.' },
  { label: 'Sleep 14 Hours', color: '#7c3aed', icon: '🌙', message: 'Third time. Are you sensing a pattern? SLEEP.' },
  { label: 'Also Sleep', color: '#059669', icon: '🛋️', message: 'The wheel tried to say something else. It couldn\'t. Sleep.' },
  { label: 'Eat + Sleep', color: '#d97706', icon: '🍜', message: 'A rare double result. First eat. Then sleep 14 hours.' },
  { label: 'Sleep 14 Hours', color: '#db2777', icon: '☁️', message: 'The Ministry\'s final answer is always the same.' },
  { label: 'Sleep 14 Hours', color: '#0891b2', icon: '⭐', message: 'You have been chosen. For sleep. By a wheel.' },
];

export default function PredictorPage() {
  const router = useRouter();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<typeof OUTCOMES[0] | null>(null);
  const [angle, setAngle] = useState(0);
  const [spinCount, setSpinCount] = useState(0);

  useEffect(() => {
    const sid = document.cookie.match(/ministry_session=([^;]+)/)?.[1] || 'anon';
    fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: sid, page: 'predictor' }) });
  }, []);

  useEffect(() => {
    drawWheel(angle);
  }, [angle]);

  const drawWheel = (currentAngle: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const r = Math.min(cx, cy) - 10;
    const sliceAngle = (2 * Math.PI) / OUTCOMES.length;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    OUTCOMES.forEach((item, i) => {
      const startAngle = currentAngle + i * sliceAngle;
      const endAngle = startAngle + sliceAngle;

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = item.color;
      ctx.fill();
      ctx.strokeStyle = '#0a0a0f';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Label
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(startAngle + sliceAngle / 2);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#fff';
      ctx.font = 'bold 11px IBM Plex Mono, monospace';
      ctx.fillText(item.icon, r - 10, 4);
      ctx.font = '9px IBM Plex Mono, monospace';
      ctx.fillText(item.label, r - 30, 4);
      ctx.restore();
    });

    // Center circle
    ctx.beginPath();
    ctx.arc(cx, cy, 20, 0, 2 * Math.PI);
    ctx.fillStyle = '#0a0a0f';
    ctx.fill();
    ctx.strokeStyle = '#c8a84b';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Pointer
    ctx.beginPath();
    ctx.moveTo(cx + r + 5, cy - 12);
    ctx.lineTo(cx + r + 5, cy + 12);
    ctx.lineTo(cx + r - 15, cy);
    ctx.closePath();
    ctx.fillStyle = '#c8a84b';
    ctx.fill();
  };

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setResult(null);
    setSpinCount(c => c + 1);

    const duration = 3000 + Math.random() * 1500;
    const extraSpins = 5 + Math.random() * 5;
    const targetAngle = angle + extraSpins * 2 * Math.PI;

    let start: number | null = null;
    const startAngle = angle;

    const animate = (timestamp: number) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease out
      const eased = 1 - Math.pow(1 - progress, 4);
      const current = startAngle + (targetAngle - startAngle) * eased;
      setAngle(current);
      drawWheel(current);

      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setSpinning(false);
        // Always lands on sleep — index 0
        const sliceAngle = (2 * Math.PI) / OUTCOMES.length;
        const normalised = ((current % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI);
        const idx = Math.floor(((2 * Math.PI - normalised) / sliceAngle)) % OUTCOMES.length;
        setResult(OUTCOMES[Math.min(idx, OUTCOMES.length - 1)]);
      }
    };
    requestAnimationFrame(animate);
  };

  return (
    <div className="min-h-screen page-fade-in" style={{ background: 'var(--bg)' }}>
      <div className="max-w-2xl mx-auto p-6">
        <div className="text-center mb-8">
          <span className="classified-badge mb-3 inline-block">ORACLE SYSTEM v3</span>
          <h1 className="stamp-font text-3xl" style={{ color: 'var(--accent)' }}>To Survive Is To Win</h1>
          <p className="mono text-sm mt-2" style={{ color: 'var(--muted)' }}>
            The Ministry Wheel of Destiny™ — Consulted by 0 students and survived
          </p>
        </div>

        {/* Wheel */}
        <div className="ministry-card p-6 mb-6">
          <div className="flex justify-center mb-6">
            <div className="relative">
              <canvas
                ref={canvasRef}
                width={340}
                height={340}
                style={{ borderRadius: '50%', display: 'block' }}
              />
            </div>
          </div>

          <button
            id="spin-btn"
            className="btn-ministry w-full"
            onClick={spin}
            disabled={spinning}
            style={{ opacity: spinning ? 0.7 : 1 }}
          >
            {spinning ? '🌀 Consulting the Oracle...' : '🎡 Spin the Wheel of Destiny'}
          </button>
        </div>

        {/* Result */}
        {result && (
          <div className="ministry-card p-6 text-center mb-6" style={{ border: `2px solid ${result.color}`, boxShadow: `0 0 30px ${result.color}40` }}>
            <div className="text-5xl mb-3 float">{result.icon}</div>
            <h2 className="stamp-font text-2xl mb-2" style={{ color: result.color }}>{result.label}</h2>
            <p className="mono text-sm" style={{ color: 'var(--muted)' }}>{result.message}</p>
            {spinCount >= 3 && (
              <p className="mono text-xs mt-3" style={{ color: 'var(--accent2)' }}>
                You've spun {spinCount} times. The Ministry notes your determination to find another outcome. There isn't one.
              </p>
            )}
          </div>
        )}

        {/* Ministry note */}
        <div className="p-4 rounded-sm text-center mb-8" style={{ background: 'var(--surface2)', border: '1px dashed var(--border)' }}>
          <p className="mono text-xs" style={{ color: 'var(--muted)' }}>
            ⚠ The Fate Predictor Wheel has been calibrated by the Bureau of Statistical Inevitability.
            All outcomes have been pre-determined. Variance is not a bug.
          </p>
        </div>

        <div className="text-center">
          <button className="btn-ministry" onClick={() => router.push('/gift')}>
            🎁 Proceed to Final Destination →
          </button>
        </div>
      </div>
    </div>
  );
}
