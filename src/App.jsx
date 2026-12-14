import React, { useState, useEffect } from 'react';
import Dashboard from './Components/Dashboard';
import Profile from './Components/Profile';
import Login from './Components/Login';
import SignUp from './Components/SignUp';
import ThemeToggle from './Components/ThemeToggle';

const clock = () =>
  new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(/\s?(AM|PM)/i, '');

// iPhone-style status bar (only inside the phone frame on bigger screens)
function StatusBar({ hero }) {
  const [time, setTime] = useState(clock());
  useEffect(() => {
    const t = setInterval(() => setTime(clock()), 15000);
    return () => clearInterval(t);
  }, []);
  const ink = hero ? 'bg-white' : 'bg-slate-900 dark:bg-white';

  return (
    <div
      className={`hidden md:flex relative h-12 shrink-0 items-end justify-between px-8 pb-1.5 text-[13px] font-semibold z-30 ${
        hero ? 'bg-blue-600 text-white' : 'bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white'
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
        <span className={`relative w-6 h-3 border rounded-[4px] p-[1px] ${hero ? 'border-white' : 'border-slate-900 dark:border-white'}`}>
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
  const [expanded, setExpanded] = useState(false); // phone view <-> full screen
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('edukonek_theme') || 'dark';
    } catch {
      return 'dark';
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem('edukonek_theme', theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const toggleTheme = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

  const signIn = (userData) => {
    setUser(userData);
    setView('home');
    setShowSignUp(false);
  };
  const signOut = () => {
    setUser(null);
    setView('home');
  };

  const frame = expanded
    ? 'md:h-screen'
    : 'md:w-[390px] md:h-[min(860px,calc(100vh-2rem))] md:rounded-[3.2rem] md:bg-black md:p-[10px] md:shadow-[0_30px_80px_rgba(0,0,0,0.45)] md:ring-1 md:ring-slate-600';

  return (
    <div
      className={`${theme === 'dark' ? 'dark' : ''} min-h-screen bg-gradient-to-br from-sky-100 dark:from-slate-950 via-slate-100 dark:via-slate-900 to-blue-200 dark:to-blue-950 ${
        expanded ? '' : 'md:p-4'
      } flex items-center justify-center font-sans text-slate-900 dark:text-white`}
    >
      <div className={`relative w-full ${frame}`}>
        {!expanded && (
          <>
            <i className="hidden md:block absolute -left-[3px] top-24 w-[3px] h-7 bg-slate-200 dark:bg-slate-600 rounded-l" />
            <i className="hidden md:block absolute -left-[3px] top-36 w-[3px] h-12 bg-slate-200 dark:bg-slate-600 rounded-l" />
            <i className="hidden md:block absolute -left-[3px] top-52 w-[3px] h-12 bg-slate-200 dark:bg-slate-600 rounded-l" />
            <i className="hidden md:block absolute -right-[3px] top-40 w-[3px] h-20 bg-slate-200 dark:bg-slate-600 rounded-r" />
          </>
        )}

        {/* PHONE SCREEN (the transform keeps pop-ups inside the screen) */}
        <div
          className={`relative h-full min-h-screen md:min-h-0 bg-slate-50 dark:bg-slate-900 ${
            expanded ? '' : 'md:rounded-[2.5rem]'
          } md:overflow-hidden flex flex-col md:[transform:translateZ(0)]`}
        >
          {!expanded && <StatusBar hero={!user} />}

          <div className="flex-1 md:overflow-y-auto flex flex-col">
            <div className={`w-full mx-auto flex-1 flex flex-col ${expanded ? 'md:max-w-3xl' : ''}`}>
              {!user && (
                <>
                  <div className="bg-gradient-to-br from-blue-600 to-indigo-600 text-white px-6 pt-8 md:pt-4 pb-16 rounded-b-[2rem]">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <h1 className="text-3xl font-extrabold tracking-tight">EduKonek PH</h1>
                        <p className="text-sm text-blue-100 mt-1">Unified Campus & Student Organization Portal</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <ThemeToggle theme={theme} onToggle={toggleTheme} />
                        <button
                          onClick={() => setShowSignUp(true)}
                          className="px-4 py-2 text-sm font-bold text-slate-900 bg-emerald-400 hover:bg-emerald-300 rounded-full shadow transition"
                        >
                          Sign Up
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="-mt-10 px-4 pb-10">
                    <Login onLoginSuccess={signIn} onSwitchToSignUp={() => setShowSignUp(true)} />
                  </div>
                </>
              )}

              {user && view === 'home' && (
                <Dashboard user={user} onOpenProfile={() => setView('profile')} theme={theme} onToggleTheme={toggleTheme} />
              )}

              {user && view === 'profile' && (
                <div className="flex-1 px-4 py-6 space-y-4">
                  <Profile user={user} onUpdateUser={(u) => setUser(u)} onBack={() => setView('home')} />
                  <button
                    onClick={toggleTheme}
                    className="w-full flex items-center justify-between p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl text-sm font-semibold"
                  >
                    <span>{theme === 'dark' ? '🌙 Night mode is on' : '☀️ Day mode is on'}</span>
                    <span className="text-xs font-normal text-slate-500 dark:text-slate-400">Tap to switch</span>
                  </button>
                  <button
                    onClick={signOut}
                    className="w-full py-3 text-sm font-bold text-red-600 dark:text-red-300 bg-red-50 dark:bg-red-950/60 hover:bg-red-100 dark:hover:bg-red-900/60 border border-red-200 dark:border-red-800 rounded-2xl transition"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>

          {showSignUp && !user && (
            <SignUp onSignUpSuccess={signIn} onSwitchToLogin={() => setShowSignUp(false)} onClose={() => setShowSignUp(false)} />
          )}

          {!expanded && (
            <i className="hidden md:block absolute bottom-1.5 left-1/2 -translate-x-1/2 w-32 h-1 rounded-full bg-slate-900/70 dark:bg-white/70 z-40 pointer-events-none" />
          )}
        </div>
      </div>

      {/* Expand / shrink the phone (laptops and tablets) */}
      <button
        onClick={() => setExpanded((e) => !e)}
        className="hidden md:flex fixed bottom-4 right-4 z-[60] items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-black/50 hover:bg-black/70 rounded-full backdrop-blur transition"
      >
        {expanded ? '⤡ Phone view' : '⤢ Expand'}
      </button>
    </div>
  );
}
