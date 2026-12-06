import React, { useState, useEffect } from 'react';
import Dashboard from './Components/Dashboard';
import Profile from './Components/Profile';
import Login from './Components/Login';
import SignUp from './Components/SignUp';
import { ensureSeedAccounts } from './Components/users';

const clock = () =>
  new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s?(AM|PM)/i, '');

// iPhone-style status bar (only shown inside the phone frame on bigger screens)
function StatusBar({ orange }) {
  const [time, setTime] = useState(clock());
  useEffect(() => {
    const t = setInterval(() => setTime(clock()), 15000);
    return () => clearInterval(t);
  }, []);
  const ink = orange ? 'bg-white' : 'bg-slate-900';

  return (
    <div
      className={`hidden md:flex relative h-12 shrink-0 items-end justify-between px-8 pb-1.5 text-[13px] font-semibold z-30 ${
        orange ? 'bg-orange-500 text-white' : 'bg-slate-50 text-slate-900'
      }`}
    >
      <span>{time}</span>
      <div className="absolute left-1/2 top-2.5 -translate-x-1/2 w-28 h-7 bg-black rounded-full" />
      <div className="flex items-center gap-1.5">
        <span className="flex items-end gap-[2px]">
          {[4, 6, 8, 10].map((h) => (
            <i key={h} style={{ height: h }} className={`w-[3px] rounded-sm ${ink}`} />
          ))}
        </span>
        <span className="text-[10px] font-bold">5G</span>
        <span className={`relative w-6 h-3 border rounded-[4px] p-[1px] ${orange ? 'border-white' : 'border-slate-900'}`}>
          <span className={`block h-full w-4/5 rounded-[2px] ${ink}`} />
        </span>
      </div>
    </div>
  );
}

export default function FINALPROJECT() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('home'); // 'home' | 'profile'
  const [showSignUp, setShowSignUp] = useState(false);

  // Make sure the founding EARIST admin account exists
  useEffect(() => {
    ensureSeedAccounts().catch((err) => console.error('Seed account failed', err));
  }, []);

  const signIn = (userData) => {
    setUser(userData);
    setView('home');
    setShowSignUp(false);
  };

  const signOut = () => {
    setUser(null);
    setView('home');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-400 via-orange-500 to-amber-500 md:p-4 flex items-center justify-center font-sans text-slate-900">
      {/* PHONE BODY (bezel + buttons appear on laptops/tablets; on a real phone the app is full-screen) */}
      <div className="relative w-full md:w-[390px] md:h-[min(860px,calc(100vh-2rem))] md:rounded-[3.2rem] md:bg-slate-900 md:p-[10px] md:shadow-[0_30px_80px_rgba(0,0,0,0.45)] md:ring-1 md:ring-slate-600">
        <i className="hidden md:block absolute -left-[3px] top-24 w-[3px] h-7 bg-slate-600 rounded-l" />
        <i className="hidden md:block absolute -left-[3px] top-36 w-[3px] h-12 bg-slate-600 rounded-l" />
        <i className="hidden md:block absolute -left-[3px] top-52 w-[3px] h-12 bg-slate-600 rounded-l" />
        <i className="hidden md:block absolute -right-[3px] top-40 w-[3px] h-20 bg-slate-600 rounded-r" />

        {/* PHONE SCREEN. The transform makes pop-ups/toasts stay inside the phone on big screens. */}
        <div className="relative h-full min-h-screen md:min-h-0 bg-slate-50 md:rounded-[2.5rem] md:overflow-hidden flex flex-col md:[transform:translateZ(0)]">
          <StatusBar orange={!user} />

          <div className="flex-1 md:overflow-y-auto flex flex-col">
            {!user && (
              <>
                <div className="bg-gradient-to-br from-orange-500 to-amber-500 text-white px-6 pt-8 md:pt-4 pb-16 rounded-b-[2rem]">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h1 className="text-3xl font-extrabold tracking-tight">EduKonek PH</h1>
                      <p className="text-sm text-orange-50 mt-1">Unified Campus & Student Organization Portal</p>
                    </div>
                    <button
                      onClick={() => setShowSignUp(true)}
                      className="shrink-0 px-4 py-2 text-sm font-bold text-orange-600 bg-white hover:bg-orange-50 rounded-full shadow transition"
                    >
                      Sign Up
                    </button>
                  </div>
                </div>
                <div className="-mt-10 px-4 pb-10">
                  <Login onLoginSuccess={signIn} onSwitchToSignUp={() => setShowSignUp(true)} />
                </div>
              </>
            )}

            {user && view === 'home' && <Dashboard user={user} onOpenProfile={() => setView('profile')} />}

            {user && view === 'profile' && (
              <div className="flex-1 px-4 py-6 space-y-4">
                <Profile user={user} onUpdateUser={(u) => setUser(u)} onBack={() => setView('home')} />
                <button
                  onClick={signOut}
                  className="w-full py-3 text-sm font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 rounded-2xl transition"
                >
                  Sign Out
                </button>
              </div>
            )}
          </div>

          {showSignUp && !user && (
            <SignUp onSignUpSuccess={signIn} onSwitchToLogin={() => setShowSignUp(false)} onClose={() => setShowSignUp(false)} />
          )}

          {/* Home indicator bar */}
          <i className="hidden md:block absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 rounded-full bg-slate-900/80 z-40 pointer-events-none" />
        </div>
      </div>
    </div>
  );
}
