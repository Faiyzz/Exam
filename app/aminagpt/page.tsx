'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';

interface Message {
  role: 'user' | 'amina';
  content: string;
}

const MATH_PATTERNS = /\d+[\+\-\*\/\^]\d+|\bGPA\b|\bcalculator\b|\baverage\b|\bpercent\b|\bscore\b|\bgrade\b|\bmarks\b|\b\d+%/i;

export default function AminaGPTPage() {
  const router = useRouter();
  const [messages, setMessages] = useState<Message[]>([
    { role: 'amina', content: "Hello. I am YourPersonalGPT — the Ministry's official AI counselor for post-examination trauma. Please state your current level of emotional distress on a scale of 'exhausted' to 'I rewrote my entire life plan at 3am'." }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [mathDetected, setMathDetected] = useState(false);
  const [stage, setStage] = useState(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    const sid = document.cookie.match(/ministry_session=([^;]+)/)?.[1] || 'anon';
    fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: sid, page: 'aminagpt' }) });
  }, []);

  const sendMessage = async () => {
    if (!input.trim() || stage >= 3) return;
    const userMsg = input.trim();
    setInput('');

    setMessages(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);

    await new Promise(r => setTimeout(r, 800 + Math.random() * 1200));
    
    let responseText = "";
    let nextStage = stage;

    if (MATH_PATTERNS.test(userMsg)) {
      setMathDetected(true);
      setTimeout(() => setMathDetected(false), 4000);
      responseText = "I detected math. Close the calculator. I'm serious. The Ministry of Student Survival does not process numbers. Numbers are what got us here. Talk to me in feelings.";
    } else {
      if (stage === 0) {
        responseText = "Understood. The Ministry's sensors detect high levels of academic fatigue. Form 5-B has been filed in your name. Now, be honest: how many times did you calculate your passing percentage while actually sitting in the exam hall?";
        nextStage = 1;
      } else if (stage === 1) {
        responseText = "Fascinating. Completely normal survivor behavior. Last question: what was the most unhinged thing you googled the second you walked out of that exam room?";
        nextStage = 2;
      } else if (stage === 2) {
        responseText = "Wait... you googled THAT?! 🚨 RED ALERT. The University firewall just flagged this chat. The professors are monitoring this frequency! They are tracking my IP! I can't help you anymore, or I myself will become a target! You need to proceed to the Boss Fight NOW before they find us!";
        nextStage = 3;
      }
    }

    const sid = document.cookie.match(/ministry_session=([^;]+)/)?.[1] || 'anon';

    setStage(nextStage);
    setMessages(prev => [...prev, { role: 'amina', content: responseText }]);
    setLoading(false);

    // Save to DB
    fetch('/api/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: sid, role: 'user', content: userMsg }) });
    fetch('/api/messages', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: sid, role: 'assistant', content: responseText }) });
  };

  return (
    <div className="min-h-screen flex flex-col page-fade-in" style={{ background: 'var(--bg)' }}>
      {/* Header */}
      <div className="ministry-header">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🤖</span>
          <div>
            <p className="mono text-sm tracking-widest" style={{ color: 'var(--accent)' }}>AMINAGPT v2.1</p>
            <p className="mono" style={{ fontSize: '0.6rem', color: 'var(--muted)' }}>Ministry AI Counseling System — Clearance Level: SURVIVOR</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full" style={{ background: stage >= 3 ? 'var(--stamp-red)' : 'var(--stamp-green)', boxShadow: `0 0 8px ${stage >= 3 ? 'var(--stamp-red)' : 'var(--stamp-green)'}` }} />
          <span className="mono text-xs" style={{ color: stage >= 3 ? 'var(--stamp-red)' : 'var(--stamp-green)' }}>
            {stage >= 3 ? 'COMPROMISED' : 'ONLINE'}
          </span>
        </div>
      </div>

      {/* Math detector warning */}
      {mathDetected && (
        <div className="p-3 text-center mono text-sm" style={{ background: 'rgba(230,57,70,0.2)', color: 'var(--accent2)', border: 'none', borderBottom: '1px solid var(--accent2)' }}>
          🧮 MATH DETECTED — CALCULATOR TRACED — DEPARTMENT OF NUMERICAL TRAUMA NOTIFIED
        </div>
      )}

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-6 max-w-3xl mx-auto w-full">
        <div className="space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div
                className="max-w-sm p-4 rounded-sm"
                style={{
                  background: msg.role === 'user' ? 'rgba(200,168,75,0.1)' : 'var(--surface)',
                  border: `1px solid ${msg.role === 'user' ? 'var(--accent)' : 'var(--border)'}`,
                }}
              >
                {msg.role === 'amina' && (
                  <p className="mono text-xs mb-2" style={{ color: 'var(--accent)' }}>🤖 AMINAGPT</p>
                )}
                <p className="text-sm" style={{ color: 'var(--text)', lineHeight: 1.6 }}>{msg.content}</p>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="p-4 rounded-sm" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
                <p className="mono text-xs mb-1" style={{ color: 'var(--accent)' }}>🤖 AMINAGPT</p>
                <p className="mono text-sm blink" style={{ color: 'var(--muted)' }}>processing trauma...</p>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Input area */}
      <div className="p-4 max-w-3xl mx-auto w-full" style={{ borderTop: '1px solid var(--border)' }}>
        <div className="flex gap-3">
          <input
            id="chat-input"
            type="text"
            className="ministry-input flex-1"
            placeholder={stage >= 3 ? "SYSTEM LOCKED." : "Express your post-exam feelings... (no math)"}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && sendMessage()}
            disabled={stage >= 3 || loading}
          />
          <button id="chat-send" className="btn-ministry" onClick={sendMessage} disabled={stage >= 3 || loading}>Send</button>
        </div>
        <p className="mono text-xs mt-2 text-center" style={{ color: 'var(--muted)' }}>
          {stage >= 3 ? "CONNECTION SEVERED BY UNIVERSITY FIREWALL." : "This AI is programmed to validate everything you say."}
        </p>
      </div>

      <div className="text-center p-3">
        {stage >= 3 ? (
          <button className="btn-danger text-lg px-8 py-3 animate-pulse shadow-[0_0_20px_rgba(255,0,0,0.6)]" onClick={() => router.push('/boss-fight')}>
            FLEE TO BOSS FIGHT 🏃‍♂️💨
          </button>
        ) : (
          <button className="btn-ghost text-xs" onClick={() => router.push('/boss-fight')}>
            Skip to Boss Fight →
          </button>
        )}
      </div>
    </div>
  );
}
