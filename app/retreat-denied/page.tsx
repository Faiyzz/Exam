'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

export default function RetreatDeniedPage() {
  const router = useRouter();

  useEffect(() => {
    // Can't go back
    window.history.pushState(null, '', window.location.href);
    window.onpopstate = () => {
      window.history.pushState(null, '', window.location.href);
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 page-fade-in" style={{ background: 'var(--bg)' }}>
      <div className="ministry-card w-full max-w-lg p-8 text-center">
        <div className="text-6xl mb-4">🚫</div>
        <div className="stamp stamp-red mb-6">RETREAT DENIED</div>
        <h1 className="stamp-font text-2xl mb-4" style={{ color: 'var(--accent2)' }}>
          THE MINISTRY DOES NOT ACCEPT RETREATS.
        </h1>
        <p className="mono text-sm mb-4" style={{ color: 'var(--muted)', lineHeight: 1.8 }}>
          You pressed "Retreat." The Ministry has logged this. Your application for withdrawal has been reviewed by the Bureau of Academic Persistence and rejected with extreme prejudice.
        </p>
        <p className="mono text-xs mb-6" style={{ color: 'var(--accent)' }}>
          You survived exams. You can survive one boss fight.
        </p>
        <div className="flex gap-3 justify-center">
          <button className="btn-ministry" onClick={() => router.push('/boss-fight')}>
            Return to Battle →
          </button>
          <button className="btn-ghost" onClick={() => router.push('/netflix')}>
            Skip (Allowed)
          </button>
        </div>
      </div>
    </div>
  );
}
