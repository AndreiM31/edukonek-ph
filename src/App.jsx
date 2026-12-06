import React, { useState } from 'react';
import Dashboard from './Components/Dashboard';
import Profile from './Components/Profile';
import Login from './Components/Login';
import SignUp from './Components/SignUp';

export default function FINALPROJECT() {
  const [user, setUser] = useState(null);
  const [view, setView] = useState('dashboard'); // 'dashboard' | 'profile'
  const [showSignUp, setShowSignUp] = useState(false);

  const signIn = (userData) => {
    setUser(userData);
    setView('dashboard');
    setShowSignUp(false);
  };

  const signOut = () => {
    setUser(null);
    setView('dashboard');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col font-sans">
      {/* TOP BAR */}
      <header className="px-4 sm:px-6 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
        <div onClick={() => user && setView('dashboard')} className={user ? 'cursor-pointer' : ''}>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-blue-400">EduKonek PH</h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">Unified Campus & Student Organization Portal</p>
        </div>

        {!user ? (
          <button
            onClick={() => setShowSignUp(true)}
            className="px-4 py-2 text-sm font-semibold text-slate-900 bg-emerald-400 hover:bg-emerald-300 rounded-lg transition shrink-0"
          >
            Sign Up
          </button>
        ) : (
          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setView('profile')}
              className={`flex items-center gap-2 pl-1.5 pr-3 py-1.5 rounded-full border transition ${
                view === 'profile'
                  ? 'bg-slate-700 border-blue-400'
                  : 'bg-slate-800 border-slate-700 hover:bg-slate-700'
              }`}
            >
              <span className="w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center text-sm font-bold overflow-hidden">
                {user.profilePic ? (
                  <img src={user.profilePic} alt="" className="w-full h-full object-cover" />
                ) : (
                  user.name.charAt(0)
                )}
              </span>
              <span className="hidden sm:block text-sm font-semibold">Profile</span>
            </button>
            <button
              onClick={signOut}
              className="px-3 py-2 text-sm font-semibold text-red-300 bg-red-950/60 hover:bg-red-900/60 border border-red-800 rounded-lg transition"
            >
              Sign Out
            </button>
          </div>
        )}
      </header>

      {/* MAIN */}
      <main className="flex-1 px-4 sm:px-6 py-8">
        {!user && (
          <div className="min-h-[60vh] flex items-center justify-center">
            <Login
              onLoginSuccess={signIn}
              onSwitchToSignUp={() => setShowSignUp(true)}
            />
          </div>
        )}

        {user && view === 'dashboard' && <Dashboard user={user} />}

        {user && view === 'profile' && (
          <Profile
            user={user}
            onUpdateUser={(updatedUser) => setUser(updatedUser)}
            onBack={() => setView('dashboard')}
          />
        )}
      </main>

      {/* SIGN UP POP-UP */}
      {showSignUp && !user && (
        <SignUp
          onSignUpSuccess={signIn}
          onSwitchToLogin={() => setShowSignUp(false)}
          onClose={() => setShowSignUp(false)}
        />
      )}
    </div>
  );
}
