'use client';

import { useState, useEffect, useRef } from 'react';
import { sounds } from '@/lib/sounds';
import { useRouter } from 'next/navigation';

const QUESTIONS = [
  { id: 'q1',  text: 'Have you checked your exam timetable even though exams are already over?' },
  { id: 'q2',  text: 'Do you still feel guilty when relaxing for more than 15 minutes?' },
  { id: 'q3',  text: 'If LMS sent a notification right now, would your heart rate increase?' },
  { id: 'q4',  text: 'Have you opened a textbook by accident and immediately closed it?' },
  { id: 'q5',  text: 'Do you remember what you wrote in Question 4(b)?' },
  { id: 'q6',  text: 'Would you voluntarily take another exam tomorrow?' },
  { id: 'q7',  text: 'Have you experienced the post-exam phenomenon known as "What do I do with my life now?"' },
  { id: 'q8',  text: 'Did at least one exam question look like it was written by a supervillain?' },
  { id: 'q9',  text: 'Would you trust your exam answers enough to bet actual money on them?' },
  { id: 'q10', text: 'Do you deserve a government-funded recovery vacation after this semester?' },
];

// Per-escape taunts
const FLEE_MSGS = [
  ['No is feeling shy. Try YES instead.', 'lol'],
  ['No is not ready for this conversation.', 'skill issue'],
  ['No has filed a restraining order against your cursor.', '😂'],
  ['No is actively avoiding you. Take the hint.', 'bro...'],
  ['One more hover and No retires permanently.', '⚠️'],
];

const CAPTCHA_ITEMS = [
  { emoji: '📄', label: 'PDF_Report.pdf' },
  { emoji: '📋', label: 'Assignment.pdf' },
  { emoji: '🗂️', label: 'Notes_Final.pdf' },
  { emoji: '📑', label: 'Exam_Paper.pdf' },
  { emoji: '📃', label: 'Lecture_Slides.pdf' },
  { emoji: '📊', label: 'GradeSheet.pdf' },
  { emoji: '📰', label: 'StudyGuide.pdf' },
  { emoji: '🗒️', label: 'TodoList.pdf' },
  { emoji: '📝', label: 'Draft_v2.pdf' },
];

const DIAGNOSIS_LINES = [
  { label: 'Post-Exam Dissociation', value: 'SEVERE (expected)', color: 'var(--accent2)' },
  { label: 'Survivor Status', value: 'CONFIRMED ✓', color: 'var(--stamp-green)' },
  { label: 'LMS Attachment Disorder', value: 'CRITICAL', color: 'var(--accent2)' },
  { label: 'Guilt-While-Relaxing Syndrome', value: 'TEXTBOOK CASE', color: 'var(--accent)' },
  { label: 'Question 4(b) Memory', value: 'WIPED (normal)', color: 'var(--muted)' },
  { label: 'Voluntary Exam Risk', value: 'ZERO — HEALTHY', color: 'var(--stamp-green)' },
  { label: 'Vacation Eligibility', value: 'MANDATORY', color: 'var(--accent3)' },
  { label: 'Overall Condition', value: 'IMPRESSIVELY INTACT', color: 'var(--accent)' },
];

export default function DiagnosisPage() {
  const router = useRouter();
  const [step, setStep] = useState<'captcha' | 'questions' | 'done'>('captcha');
  const [captchaSelected, setCaptchaSelected] = useState<number[]>([]);
  const [captchaFailed, setCaptchaFailed] = useState(false);
  const [currentQ, setCurrentQ] = useState(0);

  // NO button state — resets each question
  const [noPos, setNoPos] = useState({ x: 0, y: 0 });
  const [noEscapes, setNoEscapes] = useState(0);
  const [noSize, setNoSize] = useState(1);
  const [noGone, setNoGone] = useState(false);
  const [noMsg, setNoMsg] = useState('');
  const [noMsgSub, setNoMsgSub] = useState('');
  const [autoYes, setAutoYes] = useState(false);
  const [agreed, setAgreed] = useState(false);

  // Ref so fleeNo always reads fresh noEscapes
  const escapesRef = useRef(0);

  const resetNo = () => {
    escapesRef.current = 0;
    setNoEscapes(0);
    setNoPos({ x: 0, y: 0 });
    setNoSize(1);
    setNoGone(false);
    setNoMsg('');
    setNoMsgSub('');
    setAutoYes(false);
  };

  useEffect(() => { resetNo(); }, [currentQ]);

  const fleeNo = () => {
    const e = escapesRef.current + 1;
    escapesRef.current = e;
    setNoEscapes(e);
    sounds.noFlee();

    if (e >= 5) {
      setNoGone(true);
      sounds.noExplode();
      setNoMsg('No has left the building. 💀');
      setNoMsgSub('The Ministry has decided for you.');
      setTimeout(() => {
        setAutoYes(true);
        setTimeout(() => nextQuestion(), 1200);
      }, 800);
      return;
    }

    // Get taunts
    const [msg, sub] = FLEE_MSGS[e - 1];
    setNoMsg(msg);
    setNoMsgSub(sub);

    // Shrink
    setNoSize(Math.max(0.5, 1 - e * 0.12));

    // Jump to a random safe spot on screen
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const bw = 110; // approx button width
    const bh = 48;
    const margin = 20;
    const x = margin + Math.random() * (vw - bw - margin * 2);
    const y = margin + Math.random() * (vh - bh - margin * 2);
    setNoPos({ x, y });
  };

  const nextQuestion = () => {
    if (currentQ < QUESTIONS.length - 1) {
      sounds.click();
      setCurrentQ(q => q + 1);
    } else {
      sounds.diagComplete();
      setStep('done');
      const sid = document.cookie.match(/ministry_session=([^;]+)/)?.[1] || 'anon';
      fetch('/api/progress', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId: sid, page: 'diagnosis' }),
      });
    }
  };

  // ─── CAPTCHA ──────────────────────────────────────────────────────────────
  if (step === 'captcha') return (
    <div className="min-h-screen flex items-center justify-center p-4 page-fade-in" style={{ background: 'var(--bg)' }}>
      <div className="ministry-card w-full max-w-lg p-8">
        <div className="text-center mb-6">
          <span className="classified-badge mb-3 inline-block">Security Check</span>
          <h1 className="stamp-font text-2xl" style={{ color: 'var(--accent)' }}>MINISTRY CAPTCHA</h1>
          <p className="mono text-sm mt-2" style={{ color: 'var(--muted)' }}>
            Select all images that are <span style={{ color: 'var(--accent2)' }}>NOT a PDF</span>
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3 mb-6">
          {CAPTCHA_ITEMS.map((item, i) => (
            <button
              key={i}
              id={`captcha-item-${i}`}
              onClick={() => setCaptchaSelected(prev =>
                prev.includes(i) ? prev.filter(x => x !== i) : [...prev, i]
              )}
              className="p-4 border rounded-sm text-center transition-all"
              style={{
                background: captchaSelected.includes(i) ? 'rgba(200,168,75,0.15)' : 'var(--surface2)',
                border: captchaSelected.includes(i) ? '2px solid var(--accent)' : '1px solid var(--border)',
                cursor: 'pointer',
              }}
            >
              <div className="text-3xl mb-1">{item.emoji}</div>
              <div className="mono" style={{ fontSize: '0.6rem', color: 'var(--muted)', wordBreak: 'break-all' }}>{item.label}</div>
            </button>
          ))}
        </div>

        {!captchaFailed ? (
          <button id="captcha-submit" className="btn-ministry w-full" onClick={() => setCaptchaFailed(true)}>
            Verify — I am not a professor
          </button>
        ) : (
          <div>
            <div className="p-4 mb-4 border border-red-800 rounded-sm" style={{ background: 'rgba(230,57,70,0.1)' }}>
              <p className="mono text-sm" style={{ color: 'var(--accent2)' }}>
                ❌ You have failed. You are, in fact, a professor.
              </p>
              <p className="mono mt-2" style={{ fontSize: '0.7rem', color: 'var(--muted)' }}>
                (Every image was a PDF. There were no non-PDFs. This was never winnable.)
              </p>
            </div>
            <button id="captcha-continue" className="btn-ministry w-full" onClick={() => setStep('questions')}>
              Proceed anyway (Ministry Override)
            </button>
          </div>
        )}
      </div>
    </div>
  );

  // ─── DONE ─────────────────────────────────────────────────────────────────
  if (step === 'done') return (
    <div className="min-h-screen flex items-center justify-center p-4 page-fade-in" style={{ background: 'var(--bg)' }}>
      <div className="ministry-card w-full max-w-lg p-8">
        <div className="text-center mb-6">
          <div className="text-6xl mb-3 float">📋</div>
          <div className="stamp stamp-red mb-3" style={{ display: 'inline-block' }}>CLASSIFIED</div>
          <h2 className="stamp-font text-2xl mt-3" style={{ color: 'var(--accent)' }}>DIAGNOSIS COMPLETE</h2>
          <p className="mono text-sm mt-2" style={{ color: 'var(--muted)' }}>
            The Ministry has processed your trauma profile.<br />
            Results are legally binding and mildly concerning.
          </p>
        </div>

        <hr className="divider" />

        {/* Funny diagnosis report */}
        <div className="space-y-2 mb-6">
          <p className="mono text-xs tracking-wider mb-3" style={{ color: 'var(--muted)' }}>OFFICIAL MINISTRY REPORT — MOS/2026/AMINA:</p>
          {DIAGNOSIS_LINES.map((line, i) => (
            <div key={i} className="flex justify-between items-center p-2 rounded-sm"
              style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
              <span className="mono text-xs" style={{ color: 'var(--muted)' }}>{line.label}</span>
              <span className="mono text-xs font-bold" style={{ color: line.color }}>{line.value}</span>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-sm mb-6" style={{ background: 'rgba(200,168,75,0.05)', border: '1px solid var(--accent)' }}>
          <p className="mono text-xs text-center" style={{ color: 'var(--accent)', lineHeight: 1.9 }}>
            🏛️ The Ministry officially concludes:<br />
            <strong>You are unwell in all the right ways.</strong><br />
            Recovery is not only recommended — it is <em>mandated</em>.<br />
            Signed: The Bureau of People Who Get It
          </p>
        </div>

        {/* Mandatory self-re-checking checkbox */}
        <div className="flex items-center gap-3 mb-6 p-3 rounded-sm"
          style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
          <input
            type="checkbox"
            id="agree-checkbox"
            checked={agreed}
            onChange={e => {
              if (!e.target.checked) setTimeout(() => setAgreed(true), 180);
              else setAgreed(true);
            }}
            className="w-4 h-4 cursor-pointer"
            style={{ accentColor: 'var(--accent)' }}
          />
          <label htmlFor="agree-checkbox" className="mono text-xs" style={{ color: 'var(--text)' }}>
            I solemnly swear to stop checking LMS
          </label>
        </div>

        <button id="diagnosis-continue" className="btn-ministry w-full" onClick={() => router.push('/dashboard')}>
          Proceed to Recovery Dashboard →
        </button>
      </div>
    </div>
  );

  // ─── QUESTIONS ────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center p-4 page-fade-in"
      style={{ background: 'var(--bg)', position: 'relative', overflow: 'hidden' }}>

      {/* Fleeing NO — fixed position, always visible, never where your cursor is */}
      {!noGone && (
        <button
          id="no-flee-btn"
          onMouseEnter={fleeNo}
          onMouseMove={fleeNo}
          onClick={fleeNo}
          style={{
            position: 'fixed',
            left: noPos.x,
            top: noPos.y,
            transform: `scale(${noSize})`,
            transformOrigin: 'center',
            transition: 'left 0.18s cubic-bezier(0.34,1.56,0.64,1), top 0.18s cubic-bezier(0.34,1.56,0.64,1), transform 0.2s ease',
            zIndex: 300,
            background: 'linear-gradient(135deg, var(--accent2), #8b0000)',
            color: '#fff',
            fontFamily: 'IBM Plex Mono, monospace',
            fontWeight: 700,
            fontSize: `${0.85 * noSize}rem`,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
            padding: '0.75em 1.5em',
            border: 'none',
            borderRadius: '2px',
            cursor: 'not-allowed',
            userSelect: 'none',
            boxShadow: '0 4px 20px rgba(230,57,70,0.4)',
          }}
        >
          No
        </button>
      )}

      {/* Toast message from NO */}
      {noMsg && (
        <div
          className="fixed z-50 mono text-sm px-4 py-3 rounded-sm"
          style={{
            bottom: '24px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--surface)',
            border: '1px solid var(--accent)',
            color: 'var(--text)',
            whiteSpace: 'nowrap',
            pointerEvents: 'none',
          }}
        >
          {noMsg} <span style={{ color: 'var(--accent)', marginLeft: '6px' }}>{noMsgSub}</span>
        </div>
      )}

      {/* Auto-yes banner */}
      {autoYes && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-sm mono text-sm"
          style={{ background: 'var(--accent)', color: '#000', fontWeight: 700 }}>
          ✓ The Ministry has decided for you.
        </div>
      )}

      {/* Main question card */}
      <div className="ministry-card w-full max-w-lg p-8">
        {/* Progress */}
        <div className="mb-6">
          <div className="flex justify-between mb-2">
            <span className="mono text-xs" style={{ color: 'var(--muted)' }}>DIAGNOSTIC ASSESSMENT</span>
            <span className="mono text-xs" style={{ color: 'var(--accent)' }}>{currentQ + 1} / {QUESTIONS.length}</span>
          </div>
          <div className="progress-bar-track">
            <div className="progress-bar-fill" style={{ width: `${((currentQ + 1) / QUESTIONS.length) * 100}%` }} />
          </div>
        </div>

        <div className="text-center mb-8">
          <span className="classified-badge mb-4 inline-block">Question {currentQ + 1}</span>
          <h2 className="stamp-font text-xl leading-relaxed" style={{ color: 'var(--text)' }}>
            {QUESTIONS[currentQ].text}
          </h2>
          {noEscapes > 0 && !noGone && (
            <p className="mono text-xs mt-3" style={{ color: 'var(--muted)' }}>
              (No has fled {noEscapes} time{noEscapes !== 1 ? 's' : ''}. It knows what it's doing.)
            </p>
          )}
        </div>

        {/* YES button — always clickable */}
        <button
          id={`yes-btn-q${currentQ}`}
          className="btn-ministry w-full"
          onClick={() => nextQuestion()}
        >
          Yes
        </button>

        {/* Hint after 2 escapes */}
        {noEscapes >= 2 && !noGone && (
          <p className="mono text-xs text-center mt-4" style={{ color: 'var(--muted)' }}>
            💡 Hint: the red button is not interested in being clicked.
          </p>
        )}
      </div>
    </div>
  );
}
