'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { sounds } from '@/lib/sounds';

const FEED_POSTS = [
  {
    name: 'Chad Alpha', title: 'Crypto CEO | Sigma Grindset | Future Billionaire', time: '2h',
    text: 'I am THRILLED and HUMBLED to announce that I woke up at 3:14 AM today. Most people sleep. I grind. I yelled at a barista, took an ice bath, and launched 4 startups before 6 AM. If you are not doing this, enjoy being poor. 🚀💼 #Hustle #Grindset #SigmaMale',
    likes: '14,204', comments: '3,102', emoji: '🥶', img: '📈'
  },
  {
    name: 'Sarah Corporate', title: 'VP of Synergy & Buzzwords at TechCorp', time: '5h',
    text: 'Today I had to lay off 4,000 employees. It was the hardest thing I’ve ever done. Here is a picture of me crying in my Tesla to show how empathetic I am as a leader. Remember: it’s not about losing your job, it’s about gaining an "opportunity for growth." 🥺💔 #Leadership #Empathy #B2B',
    likes: '89,412', comments: '12,000', emoji: '😢', img: '😭'
  },
  {
    name: 'Amina A.', title: 'Professional Overthinker | Student Survivor', time: '12h',
    text: 'I am absolutely thrilled to announce that after 4 months of rigorous procrastination, 86 mental breakdowns, and consuming enough caffeine to kill a small horse, I have finally submitted my final assignment 2 minutes before the deadline. I would like to thank ChatGPT, my unstable Wi-Fi, and the fear of failure for making this possible. 🎓🎉 #Blessed #Survival #NeverAgain',
    likes: '4', comments: '1', emoji: '👩‍🎓', isUser: true
  },
  {
    name: 'Tech Bro Tony', title: 'Prompt Engineer | AI Visionary | Tech Guru', time: '1d',
    text: 'You are using ChatGPT wrong. Here are 10 prompts that will turn you into a millionaire in 24 hours. (A THREAD 🧵👇). Number 1: "Make me money." Read the rest on my newsletter. #AI #Tech #Innovation',
    likes: '45', comments: '99', emoji: '🤖', img: '🧠'
  }
];

const SKILLS = [
  { name: 'Yapping in Meetings', endorsements: 420 },
  { name: 'Using ChatGPT for Emails', endorsements: 999 },
  { name: 'Pretending to Work', endorsements: 1337 },
  { name: 'Staring Blankly at Spreadsheets', endorsements: 69 },
  { name: 'Writing "As per my last email"', endorsements: 500 },
];

export default function LinkedInPage() {
  const router = useRouter();
  const [likedPosts, setLikedPosts] = useState<number[]>([]);
  const [connectionSent, setConnectionSent] = useState(false);

  useEffect(() => {
    const sid = document.cookie.match(/ministry_session=([^;]+)/)?.[1] || 'anon';
    fetch('/api/progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sessionId: sid, page: 'linkedin' }) });
  }, []);

  const handleLike = (idx: number) => {
    if (likedPosts.includes(idx)) {
      setLikedPosts(prev => prev.filter(i => i !== idx));
    } else {
      sounds.click();
      setLikedPosts(prev => [...prev, idx]);
    }
  };

  return (
    <div className="min-h-screen page-fade-in" style={{ background: '#f3f2ef' }}>
      {/* LinkedIn-style Navbar */}
      <div className="bg-white sticky top-0 z-50 shadow-sm border-b border-gray-300 px-4 py-2 flex items-center justify-between">
        <div className="flex items-center gap-2 max-w-5xl mx-auto w-full">
          <div className="text-4xl text-blue-600 font-bold" style={{ fontFamily: 'Inter', letterSpacing: '-2px' }}>in</div>
          <div className="relative flex-1 max-w-sm ml-2 hidden md:block">
            <input type="text" placeholder="Search for jobs you're underqualified for..." className="bg-blue-50 border-none rounded text-xs p-2 w-full outline-none" />
          </div>
          <div className="flex gap-6 ml-auto">
            <button className="flex flex-col items-center text-gray-500 hover:text-black">
              <span className="text-xl">🏠</span>
              <span className="text-[10px]">Home</span>
            </button>
            <button className="flex flex-col items-center text-gray-500 hover:text-black">
              <span className="text-xl">👥</span>
              <span className="text-[10px]">Network</span>
            </button>
            <button className="flex flex-col items-center text-gray-500 hover:text-black relative">
              <span className="text-xl">💼</span>
              <span className="text-[10px]">Jobs</span>
              <span className="absolute -top-1 -right-2 bg-red-500 text-white text-[8px] px-1 rounded-full">99+</span>
            </button>
            <button className="flex flex-col items-center text-gray-500 hover:text-black">
              <span className="text-xl">🔔</span>
              <span className="text-[10px]">Notifications</span>
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-5xl mx-auto flex gap-6 pt-6 px-4">
        
        {/* Left Sidebar (Profile) */}
        <div className="w-64 hidden md:block shrink-0">
          <div className="bg-white rounded-lg shadow-sm border border-gray-300 overflow-hidden text-center mb-4">
            <div className="h-16 bg-gray-200 relative">
              <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 w-16 h-16 bg-white rounded-full border-2 border-white flex items-center justify-center text-3xl shadow-sm">
                👩‍🎓
              </div>
            </div>
            <div className="pt-10 pb-4 px-4">
              <h2 className="font-bold text-gray-900 text-sm hover:underline cursor-pointer">Amina A.</h2>
              <p className="text-xs text-gray-500 mt-1">Professional Overthinker | Student Survivor | Open to Napping</p>
            </div>
            <div className="border-t border-gray-200 py-3 text-left px-4">
              <div className="flex justify-between items-center text-xs text-gray-500 mb-1 font-semibold hover:bg-gray-50 cursor-pointer">
                <span>Profile viewers</span>
                <span className="text-blue-600">0</span>
              </div>
              <div className="flex justify-between items-center text-xs text-gray-500 font-semibold hover:bg-gray-50 cursor-pointer">
                <span>Connections</span>
                <span className="text-blue-600">3</span>
              </div>
            </div>
            <div className="border-t border-gray-200 py-3 text-left px-4 hover:bg-gray-50 cursor-pointer">
              <p className="text-xs text-gray-500">Access exclusive tools & insights</p>
              <p className="text-xs font-semibold text-gray-900 flex items-center gap-1">
                <span className="w-3 h-3 bg-yellow-400 inline-block rounded-sm"></span> Get Hired Premium (Please)
              </p>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-300 p-4 sticky top-20">
            <h3 className="font-semibold text-gray-900 text-xs mb-3">Top Skills</h3>
            <div className="space-y-3">
              {SKILLS.map((s, i) => (
                <div key={i}>
                  <p className="text-xs font-semibold text-gray-800">{s.name}</p>
                  <p className="text-[10px] text-gray-500">{s.endorsements} endorsements</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Main Feed */}
        <div className="flex-1 max-w-xl">
          {/* Post creation box */}
          <div className="bg-white rounded-lg shadow-sm border border-gray-300 p-4 mb-4">
            <div className="flex gap-3 items-center">
              <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-2xl shrink-0">👩‍🎓</div>
              <button className="flex-1 text-left bg-white border border-gray-400 hover:bg-gray-50 text-gray-500 rounded-full px-4 py-3 text-sm font-semibold transition-colors"
                onClick={() => { sounds.error(); alert('You are too exhausted to post right now.'); }}>
                Start a post (or complain about exams)...
              </button>
            </div>
            <div className="flex justify-between mt-3 px-2">
              <button className="flex items-center gap-2 text-gray-500 hover:bg-gray-100 p-2 rounded text-sm font-semibold"><span className="text-blue-500 text-lg">🖼️</span> Media</button>
              <button className="flex items-center gap-2 text-gray-500 hover:bg-gray-100 p-2 rounded text-sm font-semibold"><span className="text-yellow-600 text-lg">📅</span> Event</button>
              <button className="flex items-center gap-2 text-gray-500 hover:bg-gray-100 p-2 rounded text-sm font-semibold"><span className="text-orange-400 text-lg">📝</span> Write article</button>
            </div>
          </div>

          <div className="flex items-center gap-2 mb-4">
            <hr className="flex-1 border-gray-300" />
            <span className="text-xs text-gray-500">Sort by: <strong className="text-gray-900">Cringe</strong></span>
          </div>

          {/* Posts */}
          {FEED_POSTS.map((post, i) => (
            <div key={i} className="bg-white rounded-lg shadow-sm border border-gray-300 mb-4 overflow-hidden">
              <div className="p-4">
                <div className="flex justify-between items-start">
                  <div className="flex gap-3">
                    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center text-2xl">
                      {post.emoji}
                    </div>
                    <div>
                      <h3 className="font-bold text-gray-900 text-sm hover:text-blue-600 cursor-pointer">{post.name}</h3>
                      <p className="text-xs text-gray-500">{post.title}</p>
                      <p className="text-[10px] text-gray-400 flex items-center gap-1">{post.time} • <span className="text-[8px]">🌐</span></p>
                    </div>
                  </div>
                  {!post.isUser && (
                    <button 
                      className={`text-blue-600 font-bold text-sm hover:bg-blue-50 px-2 py-1 rounded transition-colors ${connectionSent && i === 0 ? 'opacity-50 pointer-events-none' : ''}`}
                      onClick={() => { sounds.click(); setConnectionSent(true); }}
                    >
                      + Connect
                    </button>
                  )}
                </div>

                <div className="mt-3">
                  <p className="text-sm text-gray-800 whitespace-pre-wrap leading-relaxed">{post.text}</p>
                </div>
              </div>

              {post.img && (
                <div className="w-full bg-gray-100 flex items-center justify-center py-12 text-6xl border-t border-b border-gray-200">
                  {post.img}
                </div>
              )}

              <div className="px-4 py-2 border-b border-gray-200 flex justify-between text-[11px] text-gray-500">
                <div className="flex items-center gap-1">
                  <span className="bg-blue-600 text-white rounded-full w-4 h-4 flex items-center justify-center text-[8px]">👍</span>
                  <span className="bg-red-500 text-white rounded-full w-4 h-4 flex items-center justify-center text-[8px] -ml-1 border border-white">❤️</span>
                  <span className="ml-1 hover:text-blue-600 cursor-pointer hover:underline">{likedPosts.includes(i) ? parseInt(post.likes.replace(/,/g, '')) + 1 : post.likes}</span>
                </div>
                <div className="hover:text-blue-600 cursor-pointer hover:underline">
                  {post.comments} comments • 42 reposts
                </div>
              </div>

              <div className="px-2 py-1 flex justify-between">
                <button 
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded hover:bg-gray-100 transition-colors ${likedPosts.includes(i) ? 'text-blue-600 font-bold' : 'text-gray-600 font-semibold'} text-sm`}
                  onClick={() => handleLike(i)}
                >
                  <span className="text-xl">👍</span> Like
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded hover:bg-gray-100 text-gray-600 font-semibold text-sm transition-colors">
                  <span className="text-xl">💬</span> Comment
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded hover:bg-gray-100 text-gray-600 font-semibold text-sm transition-colors">
                  <span className="text-xl">🔁</span> Repost
                </button>
                <button className="flex-1 flex items-center justify-center gap-2 py-3 rounded hover:bg-gray-100 text-gray-600 font-semibold text-sm transition-colors">
                  <span className="text-xl">✈️</span> Send
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Right Sidebar (Navigation back to app) */}
        <div className="w-72 hidden lg:block shrink-0">
          <div className="bg-white rounded-lg shadow-sm border border-gray-300 p-4 mb-4">
            <h3 className="font-semibold text-gray-900 text-sm mb-3">LinkedIn News</h3>
            <ul className="space-y-3">
              <li className="cursor-pointer group">
                <p className="text-sm font-semibold text-gray-800 group-hover:text-blue-600 group-hover:underline">Gen Z cancels the 9-to-5</p>
                <p className="text-xs text-gray-500">Top news • 99,420 readers</p>
              </li>
              <li className="cursor-pointer group">
                <p className="text-sm font-semibold text-gray-800 group-hover:text-blue-600 group-hover:underline">Company offers pizza party instead of raise</p>
                <p className="text-xs text-gray-500">Corporate • 12,301 readers</p>
              </li>
              <li className="cursor-pointer group">
                <p className="text-sm font-semibold text-gray-800 group-hover:text-blue-600 group-hover:underline">Student survives finals, barely</p>
                <p className="text-xs text-gray-500">Local news • 1 reader (You)</p>
              </li>
            </ul>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-300 p-4 text-center sticky top-20">
            <p className="text-xs text-gray-500 mb-3">Ready to leave the corporate brainrot?</p>
            <button 
              className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-full hover:bg-blue-700 transition-colors"
              onClick={() => { sounds.win(); router.push('/predictor'); }}
            >
              Escape to Fate Predictor
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
