'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

const PAGES = [
  { path: '/diagnosis', label: 'Trauma Assessment', icon: '📋' },
  { path: '/dashboard', label: 'Recovery Dashboard', icon: '📊' },
  { path: '/aminagpt', label: 'AminaGPT Counseling', icon: '🤖' },
  { path: '/boss-fight', label: 'Boss Fight: Finals', icon: '⚔️' },
  { path: '/netflix', label: 'Mandatory Rest Protocol', icon: '📺' },
  { path: '/linkedin', label: 'Career Delusion Centre', icon: '💼' },
  { path: '/predictor', label: 'Fate Predictor', icon: '🎡' },
  { path: '/gift', label: '??? CLASSIFIED ???', icon: '🎁' },
];

export default function DashboardPage() {
  const router = useRouter();
  const [motivation, setMotivation] = useState(12);
  const [chaos, setChaos] = useState(94);
  const [sleep, setSleep] = useState(3);
  const [gpa, setGpa] = useState('???');
  const [trauma, setTrauma] = useState(87);
  const [tick, setTick] = useState(0);
  const [completedPages, setCompletedPages] = useState<string[]>(['diagnosis', 'dashboard']);
  const [alerts, setAlerts] = useState<string[]>([
    'Detected: 3 unopened study guides',
    'Warning: Motivation critically low',
    'Alert: Sleep debt at 847 hours',
  ]);

  useEffect(() => {
    const sid = document.cookie.match(/ministry_session=([^;]+)/)?.[1] || 'anon';
    fetch(`/api/progress?sessionId=${sid}`)
      .then(res => res.json())
      .then(data => {
        if (data.completed && data.completed.length > 0) {
          setCompletedPages(prev => Array.from(new Set([...prev, ...data.completed])));
        }
      });
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      setTick(t => t + 1);
      setMotivation(m => Math.max(1, Math.min(15, m + (Math.random() > 0.7 ? 1 : -1))));
      setChaos(c => Math.max(80, Math.min(99, c + (Math.random() > 0.5 ? 1 : -1))));
      setSleep(s => Math.max(1, Math.min(6, s + (Math.random() > 0.8 ? 0.5 : -0.2))));
      setTrauma(t => Math.max(75, Math.min(99, t + (Math.random() > 0.6 ? 1 : -0.5))));

      // Random new alerts
      if (Math.random() > 0.8) {
        const newAlerts = [
          'Recalculating GPA hope: insufficient data',
          'Detected: You just thought about that one exam',
          'Ministry update: Coffee is not a food group',
          'Warning: Screen time exceeds geological epoch',
          'Alert: Motivation.exe has stopped responding',
          'Critical: Shower timer exceeded 72 hours',
          'Notice: Your bed misses you professionally',
        ];
        setAlerts(prev => [newAlerts[Math.floor(Math.random() * newAlerts.length)], ...prev.slice(0, 4)]);
      }
    }, 1500);
    return () => clearInterval(interval);
  }, []);

  const markPage = (page: string) => {
    const sid = document.cookie.match(/ministry_session=([^;]+)/)?.[1] || 'anon';
    fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: sid, page }) });
  };

  return (
    <div className="min-h-screen page-fade-in" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <div className="ministry-header">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🏛️</span>
          <div>
            <p className="mono text-xs tracking-widest" style={{ color: 'var(--accent)' }}>MINISTRY OF STUDENT SURVIVAL</p>
            <p className="mono" style={{ fontSize: '0.6rem', color: 'var(--muted)' }}>Recovery Dashboard — Amina A.</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="classified-badge">ACTIVE</span>
          <span className="mono text-xs blink" style={{ color: 'var(--accent2)' }}>● LIVE</span>
        </div>
      </div>

      <div className="p-6 max-w-6xl mx-auto">
        {/* Metrics row */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {[
            { label: 'Motivation', value: `${motivation}%`, trend: '↓ declining', color: 'var(--accent2)', icon: '💀' },
            { label: 'Chaos Level', value: `${chaos}%`, trend: '↑ rising', color: 'var(--accent)', icon: '🌪️' },
            { label: 'Avg Sleep', value: `${sleep.toFixed(1)}h`, trend: '↓ insufficient', color: 'var(--accent3)', icon: '😴' },
            { label: 'GPA Status', value: gpa, trend: 'pending prayer', color: 'var(--stamp-green)', icon: '🙏' },
          ].map((m, i) => (
            <div key={i} className="ministry-card p-4">
              <div className="flex justify-between items-start mb-2">
                <span className="mono text-xs" style={{ color: 'var(--muted)' }}>{m.label.toUpperCase()}</span>
                <span className="text-lg">{m.icon}</span>
              </div>
              <div className="mono text-2xl font-bold mb-1" style={{ color: m.color }}>{m.value}</div>
              <div className="mono text-xs" style={{ color: 'var(--muted)' }}>{m.trend}</div>
              <div className="progress-bar-track mt-2" style={{ height: '4px' }}>
                <div className="progress-bar-fill" style={{
                  width: m.label === 'Motivation' ? `${motivation}%` :
                    m.label === 'Chaos Level' ? `${chaos}%` :
                      m.label === 'Avg Sleep' ? `${(sleep / 10) * 100}%` : '42%',
                  background: m.color
                }} />
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Navigation menu */}
          <div className="md:col-span-2 ministry-card p-6">
            <h2 className="mono text-sm tracking-wider mb-4" style={{ color: 'var(--accent)' }}>
              📁 RECOVERY PROTOCOL — ACTIVE MODULES
            </h2>
            <div className="space-y-2">
              {PAGES.map((page, i) => {
                const pageId = page.path.replace('/', '');
                const isDone = completedPages.includes(pageId);
                const otherPages = PAGES.filter(p => p.path !== '/gift').map(p => p.path.replace('/', ''));
                const isLocked = page.path === '/gift' && !otherPages.every(p => completedPages.includes(p));

                return (
                  <Link
                    key={i}
                    href={isLocked ? '#' : page.path}
                    id={`nav-${pageId}`}
                    onClick={(e) => {
                      if (isLocked) { e.preventDefault(); return; }
                      markPage(pageId);
                    }}
                    className={`flex items-center gap-3 p-3 rounded-sm transition-all block ${isLocked ? 'opacity-50 cursor-not-allowed' : ''}`}
                    style={{
                      background: isDone ? 'rgba(200,168,75,0.05)' : 'var(--surface2)',
                      border: `1px solid ${isDone ? 'var(--accent)' : 'var(--border)'}`,
                      textDecoration: 'none',
                      color: 'var(--text)',
                    }}
                  >
                    <span className="text-xl">{page.icon}</span>
                    <div className="flex-1">
                      <p className="mono text-sm">{page.label}</p>
                    </div>
                    <span className="mono text-xs" style={{ color: isDone ? 'var(--stamp-green)' : (isLocked ? 'var(--stamp-red)' : 'var(--muted)') }}>
                      {isDone ? '✓ DONE' : (isLocked ? '🔒 LOCKED' : '→ ENTER')}
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Alert log */}
          <div className="ministry-card p-6">
            <h2 className="mono text-sm tracking-wider mb-4" style={{ color: 'var(--accent2)' }}>
              🚨 MINISTRY ALERT LOG
            </h2>
            <div className="space-y-2" style={{ maxHeight: '400px', overflowY: 'auto' }}>
              {alerts.map((a, i) => (
                <div key={i} className="p-2 rounded-sm" style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
                  <p className="mono" style={{ fontSize: '0.65rem', color: i === 0 ? 'var(--accent2)' : 'var(--muted)' }}>
                    {i === 0 && '● NEW: '}{a}
                  </p>
                </div>
              ))}
            </div>

            <hr className="divider" />

            <div className="text-center">
              <p className="mono text-xs mb-2" style={{ color: 'var(--muted)' }}>TRAUMA INDEX</p>
              <div className="text-4xl font-bold mono" style={{ color: 'var(--accent2)' }}>{trauma.toFixed(0)}%</div>
              <p className="mono" style={{ fontSize: '0.65rem', color: 'var(--muted)' }}>Ministry-certified</p>
            </div>
          </div>
        </div>

        {/* Bottom notice */}
        <div className="mt-6 p-4 rounded-sm text-center" style={{ background: 'var(--surface2)', border: '1px dashed var(--border)' }}>
          <p className="mono text-xs" style={{ color: 'var(--muted)' }}>
            ⚠ This dashboard is updated in real-time by Ministry surveillance drones. All metrics are official.
            Disputing them constitutes Form 9-X (Academic Denial Disorder) and will extend your recovery period by one additional semester.
          </p>
        </div>
      </div>
    </div>
  );
}
