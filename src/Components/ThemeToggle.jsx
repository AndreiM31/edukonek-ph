import React from 'react';

export default function ThemeToggle({ theme, onToggle }) {
  return (
    <button
      onClick={onToggle}
      aria-label="Toggle night mode"
      title={theme === 'dark' ? 'Switch to day mode' : 'Switch to night mode'}
      className="w-10 h-10 shrink-0 flex items-center justify-center text-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition"
    >
      {theme === 'dark' ? '☀️' : '🌙'}
    </button>
  );
}
