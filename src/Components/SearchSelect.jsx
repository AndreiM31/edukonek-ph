import React, { useState, useEffect } from 'react';

const inputCls = 'w-full p-2.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg text-sm';
const labelCls = 'block text-xs text-slate-500 dark:text-slate-400 mb-1';

// Search-as-you-type dropdown.
// options: [{ key, label, sub? }]   selected: an option object or null
export default function SearchSelect({
  label,
  placeholder,
  options,
  selected,
  onSelect,
  onClear,
  emptyMessage,
  disabled = false
}) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (selected) setQuery(selected.label);
  }, [selected?.key, selected?.label]);

  const q = query.trim().toLowerCase();
  const showAll = !q || (selected && query === selected.label);
  const filtered = showAll
    ? options
    : options.filter((o) => `${o.label} ${o.sub || ''}`.toLowerCase().includes(q));

  return (
    <div className="relative">
      <label className={labelCls}>{label}</label>
      <input
        type="text"
        autoComplete="off"
        disabled={disabled}
        placeholder={placeholder}
        value={query}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          if (selected) onClear();
        }}
        className={`${inputCls} disabled:opacity-50 ${selected ? 'border-emerald-400 dark:border-emerald-500/60' : ''}`}
      />
      {open && !disabled && (
        <ul className="absolute z-20 mt-1 w-full max-h-48 overflow-y-auto bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg shadow-xl text-sm">
          {filtered.length === 0 ? (
            <li className="px-3 py-2 text-amber-600 dark:text-amber-400">{emptyMessage}</li>
          ) : (
            filtered.map((o) => (
              <li
                key={o.key}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSelect(o);
                  setOpen(false);
                }}
                className="px-3 py-2 cursor-pointer hover:bg-white dark:hover:bg-slate-800"
              >
                <span className="text-slate-800 dark:text-slate-200">{o.label}</span>
                {o.sub && <span className="block text-xs text-slate-400 dark:text-slate-500">{o.sub}</span>}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
