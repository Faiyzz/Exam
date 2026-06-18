'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';

type Phase = 'intro' | 'compose' | 'sending' | 'reply1' | 'compose2' | 'reply2' | 'win' | 'lose';

const OPENINGS = [
  { label: 'Dear Prof,', value: 'Dear Professor,' },
  { label: 'Hi sir/ma\'am,', value: 'Hi Sir/Ma\'am,' },
  { label: 'To Whom It May Concern,', value: 'To Whom It May Concern,' },
  { label: 'Respected Sir,', value: 'Most Respected and Honoured Sir,' },
  { label: 'Good Evening,', value: 'Good Evening (It is 2am),' },
];

const BODIES = [
  { label: 'I studied very hard', text: 'I studied very hard for this exam and feel my grade does not reflect my efforts.' },
  { label: 'I had a rough semester', text: 'I had an extremely difficult semester and would appreciate any consideration of my circumstances.' },
  { label: 'I think marking error', text: 'I believe there may have been an error in the marking of my paper, particularly Question 4.' },
  { label: 'The rubric was unclear', text: 'The rubric was somewhat ambiguous and I interpreted the questions differently than intended.' },
  { label: 'I deserve more marks', text: 'I feel my answers demonstrated sufficient understanding and merit a higher mark.' },
];

const CLOSINGS = [
  { label: 'Regards', value: 'Regards,' },
  { label: 'Kind Regards', value: 'Kind Regards,' },
  { label: 'With respect', value: 'With the utmost respect,' },
  { label: 'Sincerely', value: 'Sincerely and desperately,' },
  { label: 'Thank you (please)', value: 'Thank you very much and I am so sorry for emailing (please respond),' },
];

const PROF_REPLIES = [
  `Thank you for your email.\n\nI have reviewed your concern.\n\nThe marks stand.\n\nRegards,\nProf. FinalExam`,
  `Dear Student,\n\nYour paper has been re-examined.\n\nThe marks have been adjusted.\n\nYou have lost 2 more marks.\n\nHave a good day.`,
  `Hello,\n\nThank you for reaching out.\n\nPlease refer to the course outline, Section 3, Paragraph 4, Footnote 7, which states that all grades are final.\n\nThis email has been logged.\n\nBest,\nProf. FinalExam.exe`,
];

const ESCALATIONS = [
  { label: 'I really need this mark', text: 'I really need these marks to maintain my GPA. Please reconsider.' },
  { label: 'What about my effort?', text: 'My effort and dedication to this course should surely count for something.' },
  { label: 'Can I get +2 at least?', text: 'I understand your decision but would even 2 additional marks be possible?' },
  { label: 'I will cry (I am crying)', text: 'I am not okay. Please. Just look at it again. Please.' },
];

const FINAL_REPLIES = [
  { result: 'win', msg: `Fine.\n\n+2 marks.\n\nDo not email me again.\n\nI mean it.\n\n— Prof. FinalExam.exe\n\n[This inbox is no longer monitored]` },
  { result: 'win', msg: `Upon reflection, I am awarding you a single mark.\n\nThis conversation is over.\n\nI am leaving the country.\n\n— Prof.exe` },
  { result: 'lose', msg: `Your email has been forwarded to the Dean.\n\nNot for grade reconsideration.\n\nFor excessive emailing.\n\nGoodbye.\n\n— Prof. FinalExam.exe\n[Automated Response — Prof is on sabbatical]` },
  { result: 'lose', msg: `Dear Student,\n\nI have considered your request.\n\nNo.\n\n— Prof.exe\n\nP.S. Please stop checking LMS. The grade will not change.` },
];

export default function BossFightPage() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>('intro');
  const [opening, setOpening] = useState('');
  const [body, setBody] = useState('');
  const [closing, setClosing] = useState('');
  const [escalation, setEscalation] = useState('');
  const [sendProgress, setSendProgress] = useState(0);
  const [sendMsg, setSendMsg] = useState('');
  const [reply, setReply] = useState('');
  const [finalReply, setFinalReply] = useState<typeof FINAL_REPLIES[0] | null>(null);
  const [round, setRound] = useState(1);

  useEffect(() => {
    const sid = document.cookie.match(/ministry_session=([^;]+)/)?.[1] || 'anon';
    fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: sid, page: 'boss-fight' }) });
  }, []);

  const sendEmail = async () => {
    if (!opening || !body || !closing) return;
    setPhase('sending');
    const steps = [
      { p: 15, msg: 'Composing...' },
      { p: 35, msg: 'Rereading for the 8th time...' },
      { p: 50, msg: 'Adding "I hope this email finds you well"...' },
      { p: 65, msg: 'Deleting "I hope this email finds you well"...' },
      { p: 80, msg: 'Attaching exam paper as evidence...' },
      { p: 92, msg: 'Hovering over Send for 2 minutes...' },
      { p: 99, msg: 'Sending. No going back now.' },
      { p: 100, msg: 'Sent. Oh no.' },
    ];
    for (const s of steps) {
      await new Promise(r => setTimeout(r, 400 + Math.random() * 300));
      setSendProgress(s.p); setSendMsg(s.msg);
    }
    await new Promise(r => setTimeout(r, 600));
    setReply(PROF_REPLIES[Math.floor(Math.random() * PROF_REPLIES.length)]);
    setPhase('reply1');
  };

  const sendFollowUp = async () => {
    if (!escalation) return;
    setPhase('sending');
    const steps = [
      { p: 20, msg: 'Writing follow-up email...' },
      { p: 50, msg: 'Questioning your life choices...' },
      { p: 80, msg: 'Sending anyway...' },
      { p: 100, msg: 'Delivered. God help you.' },
    ];
    for (const s of steps) {
      await new Promise(r => setTimeout(r, 400 + Math.random() * 300));
      setSendProgress(s.p); setSendMsg(s.msg);
    }
    await new Promise(r => setTimeout(r, 500));
    const fr = FINAL_REPLIES[Math.floor(Math.random() * FINAL_REPLIES.length)];
    setFinalReply(fr);
    setPhase(fr.result === 'win' ? 'win' : 'lose');
  };

  // ── INTRO ──
  if (phase === 'intro') return (
    <div className="min-h-screen flex items-center justify-center p-4 page-fade-in" style={{ background: 'var(--bg)' }}>
      <div className="ministry-card w-full max-w-lg p-8 text-center">
        <span className="classified-badge mb-4 inline-block">BOSS ENCOUNTER</span>
        <div className="text-6xl mb-4 float">📧</div>
        <h1 className="stamp-font text-2xl mb-2" style={{ color: 'var(--accent2)' }}>THE GRADE NEGOTIATION</h1>
        <p className="mono text-xs mb-6" style={{ color: 'var(--muted)', lineHeight: 1.9 }}>
          Results dropped. You checked. You shouldn't have checked.<br />
          But you checked. And now you're sitting here at 11pm<br />
          opening a new Gmail tab addressed to Prof. FinalExam.exe.<br />
          <span style={{ color: 'var(--accent)' }}>This is the boss fight.</span>
        </p>
        <div className="p-4 rounded-sm mb-6 text-left" style={{ background: 'var(--surface2)', border: '1px solid var(--border)' }}>
          <p className="mono text-xs" style={{ color: 'var(--muted)', lineHeight: 1.9 }}>
            BOSS: <span style={{ color: 'var(--accent2)' }}>Prof. FinalExam.exe</span><br />
            STATUS: Online · Last seen: Declining office hours<br />
            WEAKNESS: Unknown<br />
            STRATEGY: Write a very polite email.<br />
            EXPECTED OUTCOME: +0 marks and a lecture about the syllabus.
          </p>
        </div>
        <button id="start-fight-btn" className="btn-ministry w-full" onClick={() => setPhase('compose')}>
          📧 Open Gmail and Begin
        </button>
      </div>
    </div>
  );

  // ── COMPOSE ──
  if (phase === 'compose') return (
    <div className="min-h-screen flex items-center justify-center p-4 page-fade-in" style={{ background: '#0a0f1a' }}>
      <div className="w-full max-w-2xl">
        {/* Fake Gmail header */}
        <div className="p-3 rounded-t-sm flex items-center gap-3" style={{ background: '#1a1a2e', border: '1px solid #2a2a3f', borderBottom: 'none' }}>
          <span className="text-xl">📧</span>
          <span className="mono text-xs" style={{ color: 'var(--muted)' }}>New Message — Gmail (Ministry Edition)</span>
          <span className="mono text-xs ml-auto blink" style={{ color: 'var(--accent2)' }}>Draft not saved</span>
        </div>
        <div className="p-6 rounded-b-sm" style={{ background: '#111118', border: '1px solid var(--border)' }}>
          <div className="mono text-xs mb-1" style={{ color: 'var(--muted)' }}>To: prof.finalexam@university.edu.pk</div>
          <div className="mono text-xs mb-4" style={{ color: 'var(--muted)' }}>Subject: Grade Reconsideration Request — URGENT PLEASE</div>
          <hr className="divider" />

          {/* Opening */}
          <div className="mb-4">
            <p className="mono text-xs mb-2" style={{ color: 'var(--accent)' }}>CHOOSE YOUR OPENING:</p>
            <div className="flex flex-wrap gap-2">
              {OPENINGS.map((o, i) => (
                <button key={i} onClick={() => setOpening(o.value)} className="btn-ghost"
                  style={{ fontSize: '0.7rem', padding: '0.4em 0.8em', background: opening === o.value ? 'rgba(200,168,75,0.15)' : '' }}>
                  {o.label}
                </button>
              ))}
            </div>
          </div>

          {/* Body */}
          <div className="mb-4">
            <p className="mono text-xs mb-2" style={{ color: 'var(--accent)' }}>CHOOSE YOUR ARGUMENT:</p>
            <div className="flex flex-col gap-2">
              {BODIES.map((b, i) => (
                <button key={i} onClick={() => setBody(b.text)} className="btn-ghost text-left"
                  style={{ fontSize: '0.7rem', padding: '0.5em 0.8em', background: body === b.text ? 'rgba(200,168,75,0.15)' : '' }}>
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          {/* Closing */}
          <div className="mb-6">
            <p className="mono text-xs mb-2" style={{ color: 'var(--accent)' }}>CHOOSE YOUR SIGN-OFF:</p>
            <div className="flex flex-wrap gap-2">
              {CLOSINGS.map((c, i) => (
                <button key={i} onClick={() => setClosing(c.value)} className="btn-ghost"
                  style={{ fontSize: '0.7rem', padding: '0.4em 0.8em', background: closing === c.value ? 'rgba(200,168,75,0.15)' : '' }}>
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          {/* Preview */}
          {(opening || body || closing) && (
            <div className="p-4 rounded-sm mb-4" style={{ background: 'var(--surface2)', border: '1px solid var(--border)', fontFamily: 'Special Elite, cursive', fontSize: '0.8rem', lineHeight: 2, color: 'var(--text)' }}>
              {opening && <p>{opening}</p>}
              {body && <p style={{ marginTop: '0.5rem' }}>{body}</p>}
              {closing && <p style={{ marginTop: '0.5rem' }}>{closing}<br />Amina</p>}
            </div>
          )}

          <button
            id="send-btn"
            className="btn-ministry w-full"
            onClick={sendEmail}
            disabled={!opening || !body || !closing}
            style={{ opacity: (!opening || !body || !closing) ? 0.5 : 1 }}
          >
            📤 Send (No Going Back)
          </button>
        </div>
      </div>
    </div>
  );

  // ── SENDING ──
  if (phase === 'sending') return (
    <div className="min-h-screen flex items-center justify-center p-4" style={{ background: 'var(--bg)' }}>
      <div className="text-center w-full max-w-md">
        <div className="text-5xl mb-4 float">📨</div>
        <p className="mono text-lg mb-4" style={{ color: 'var(--accent)' }}>{sendMsg}</p>
        <div className="progress-bar-track" style={{ height: '10px' }}>
          <div className="progress-bar-fill" style={{ width: `${sendProgress}%` }} />
        </div>
        <p className="mono text-xs mt-2" style={{ color: 'var(--muted)' }}>{sendProgress}%</p>
      </div>
    </div>
  );

  // ── REPLY 1 ──
  if (phase === 'reply1') return (
    <div className="min-h-screen flex items-center justify-center p-4 page-fade-in" style={{ background: '#0a0f1a' }}>
      <div className="w-full max-w-lg">
        <div className="p-3 rounded-t-sm" style={{ background: '#1a1a2e', border: '1px solid #2a2a3f', borderBottom: 'none' }}>
          <span className="mono text-xs" style={{ color: 'var(--accent2)' }}>📩 New email from: prof.finalexam@university.edu.pk</span>
        </div>
        <div className="p-6 rounded-b-sm mb-4" style={{ background: '#111118', border: '1px solid var(--border)' }}>
          <p className="mono text-xs mb-3" style={{ color: 'var(--muted)' }}>Subject: Re: Grade Reconsideration Request — URGENT PLEASE</p>
          <hr className="divider" />
          <pre className="text-sm mt-4" style={{ color: 'var(--text)', fontFamily: 'Special Elite, cursive', lineHeight: 2, whiteSpace: 'pre-wrap' }}>
            {reply}
          </pre>
        </div>
        <div className="ministry-card p-4 text-center">
          <p className="mono text-xs mb-3" style={{ color: 'var(--accent2)' }}>The marks stand. Do you accept this? (You don't have to.)</p>
          <div className="flex gap-3 justify-center">
            <button className="btn-danger" onClick={() => setPhase('compose2')}>📧 Send a Follow-up (Unwise)</button>
            <button className="btn-ghost" onClick={() => router.push('/netflix')}>Accept Fate → </button>
          </div>
        </div>
      </div>
    </div>
  );

  // ── COMPOSE 2 ──
  if (phase === 'compose2') return (
    <div className="min-h-screen flex items-center justify-center p-4 page-fade-in" style={{ background: '#0a0f1a' }}>
      <div className="w-full max-w-2xl">
        <div className="p-3 rounded-t-sm" style={{ background: '#1a1a2e', border: '1px solid #2a2a3f', borderBottom: 'none' }}>
          <span className="mono text-xs" style={{ color: 'var(--muted)' }}>Re: Re: Grade Reconsideration — (this is the second email)</span>
        </div>
        <div className="p-6 rounded-b-sm" style={{ background: '#111118', border: '1px solid var(--border)' }}>
          <p className="mono text-xs mb-4" style={{ color: 'var(--accent2)' }}>
            ⚠ Warning: Sending a follow-up email is 37% more likely to result in additional mark deductions.
            The Ministry advises against this. You are doing it anyway.
          </p>
          <p className="mono text-xs mb-3" style={{ color: 'var(--accent)' }}>YOUR FOLLOW-UP MESSAGE:</p>
          <div className="flex flex-col gap-2 mb-6">
            {ESCALATIONS.map((e, i) => (
              <button key={i} onClick={() => setEscalation(e.text)} className="btn-ghost text-left"
                style={{ fontSize: '0.75rem', padding: '0.6em 0.8em', background: escalation === e.text ? 'rgba(200,168,75,0.15)' : '' }}>
                {e.label}
              </button>
            ))}
          </div>
          {escalation && (
            <div className="p-3 rounded-sm mb-4" style={{ background: 'var(--surface2)', border: '1px solid var(--border)', fontFamily: 'Special Elite, cursive', fontSize: '0.8rem', color: 'var(--text)', lineHeight: 2 }}>
              <p>Dear Professor,</p>
              <p style={{ marginTop: '0.5rem' }}>{escalation}</p>
              <p style={{ marginTop: '0.5rem' }}>Kind regards,<br />Amina (Student ID: Desperate/01)</p>
            </div>
          )}
          <button className="btn-danger w-full" onClick={sendFollowUp} disabled={!escalation} style={{ opacity: !escalation ? 0.5 : 1 }}>
            📤 Send Follow-up (This is Probably a Mistake)
          </button>
        </div>
      </div>
    </div>
  );

  // ── WIN ──
  if (phase === 'win') return (
    <div className="min-h-screen flex items-center justify-center p-4 page-fade-in" style={{ background: 'var(--bg)' }}>
      <div className="ministry-card w-full max-w-lg p-8 text-center">
        <div className="text-6xl mb-4 float">🏆</div>
        <h1 className="stamp-font text-2xl mb-3" style={{ color: 'var(--accent)' }}>NEGOTIATION SUCCESSFUL</h1>
        <div className="p-4 rounded-sm mb-4" style={{ background: '#111118', border: '1px solid var(--accent)' }}>
          <pre className="text-sm text-left" style={{ fontFamily: 'Special Elite, cursive', color: 'var(--text)', lineHeight: 2, whiteSpace: 'pre-wrap' }}>
            {finalReply?.msg}
          </pre>
        </div>
        <p className="mono text-xs mb-6" style={{ color: 'var(--muted)' }}>
          You gained +2 marks. You needed +18.<br />
          The Ministry counts this as a historic victory.<br />
          You are the only student to ever get a response.
        </p>
        <div className="stamp stamp-gold mb-4" style={{ display: 'inline-block' }}>+2 Marks Secured</div>
        <button className="btn-ministry w-full mt-4" onClick={() => router.push('/netflix')}>
          Proceed to Well-Deserved Rest →
        </button>
      </div>
    </div>
  );

  // ── LOSE ──
  if (phase === 'lose') return (
    <div className="min-h-screen flex items-center justify-center p-4 page-fade-in" style={{ background: 'var(--bg)' }}>
      <div className="ministry-card w-full max-w-lg p-8 text-center">
        <div className="text-6xl mb-4">💀</div>
        <h1 className="stamp-font text-2xl mb-3" style={{ color: 'var(--accent2)' }}>NEGOTIATION FAILED</h1>
        <div className="p-4 rounded-sm mb-4" style={{ background: '#111118', border: '1px solid var(--accent2)' }}>
          <pre className="text-sm text-left" style={{ fontFamily: 'Special Elite, cursive', color: 'var(--text)', lineHeight: 2, whiteSpace: 'pre-wrap' }}>
            {finalReply?.msg}
          </pre>
        </div>
        <p className="mono text-xs mb-6" style={{ color: 'var(--muted)' }}>
          The marks did not change. But you tried.<br />
          And that's either brave or unhinged.<br />
          <span style={{ color: 'var(--accent)' }}>The Ministry respects both equally.</span>
        </p>
        <div className="flex gap-3 justify-center">
          <button className="btn-danger" onClick={() => router.push('/retreat-denied')}>← Retreat</button>
          <button className="btn-ministry" onClick={() => { setPhase('intro'); setOpening(''); setBody(''); setClosing(''); setEscalation(''); setSendProgress(0); }}>Try Again</button>
        </div>
      </div>
    </div>
  );

  return null;
}
