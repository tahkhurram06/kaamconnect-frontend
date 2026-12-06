import { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronDown, ChevronLeft, ChevronRight, Check } from 'lucide-react';
import { cx } from './ui.jsx';

const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
const toIso = (y, m, day) => `${y}-${String(m + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

function useOutsideClose(open, close) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => { if (ref.current && !ref.current.contains(e.target)) close(); };
    const onKey = (e) => e.key === 'Escape' && close();
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open, close]);
  return ref;
}

// Calendar-style date picker, styled to match the rest of the app
// (native <input type="date"> renders an unthemed OS control).
export function DatePicker({ value, onChange, min, placeholder = 'Select a date', error }) {
  const [open, setOpen] = useState(false);
  const today = new Date();
  const base = value ? new Date(value + 'T00:00:00') : min ? new Date(min + 'T00:00:00') : today;
  const [view, setView] = useState(new Date(base.getFullYear(), base.getMonth(), 1));
  const ref = useOutsideClose(open, () => setOpen(false));

  const y = view.getFullYear();
  const m = view.getMonth();
  const firstDow = new Date(y, m, 1).getDay();
  const daysInMonth = new Date(y, m + 1, 0).getDate();
  const cells = [...Array(firstDow).fill(null), ...Array.from({ length: daysInMonth }, (_, i) => i + 1)];
  const minIso = min || null;
  const todayIso = toIso(today.getFullYear(), today.getMonth(), today.getDate());

  const pick = (day) => {
    onChange(toIso(y, m, day));
    setOpen(false);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={cx('input flex items-center justify-between gap-2 text-left', error && 'border-red-500')}
        aria-haspopup="dialog"
        aria-expanded={open}
      >
        <span className={value ? '' : 'text-muted'}>
          {value ? new Date(value + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }) : placeholder}
        </span>
        <Calendar size={16} className="shrink-0 text-muted" />
      </button>

      {open && (
        <div role="dialog" aria-label="Choose a date" className="anim-pop absolute left-0 top-[calc(100%+6px)] z-20 w-72 rounded-2xl bg-surface p-3 shadow-2xl ring-1 ring-line">
          <div className="mb-2 flex items-center justify-between">
            <button type="button" aria-label="Previous month" onClick={() => setView(new Date(y, m - 1, 1))} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-mint">
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-extrabold">{view.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</span>
            <button type="button" aria-label="Next month" onClick={() => setView(new Date(y, m + 1, 1))} className="grid h-8 w-8 place-items-center rounded-lg hover:bg-mint">
              <ChevronRight size={16} />
            </button>
          </div>
          <div className="grid grid-cols-7 gap-1 text-center text-xs font-bold text-muted">
            {WEEKDAYS.map((w) => <span key={w} className="py-1">{w}</span>)}
          </div>
          <div className="grid grid-cols-7 gap-1">
            {cells.map((day, i) => {
              if (!day) return <span key={i} />;
              const iso = toIso(y, m, day);
              const disabled = minIso && iso < minIso;
              const isSelected = iso === value;
              const isToday = iso === todayIso;
              return (
                <button
                  key={i}
                  type="button"
                  disabled={disabled}
                  onClick={() => pick(day)}
                  className={cx(
                    'grid h-9 w-9 place-items-center rounded-xl text-sm font-semibold transition',
                    disabled && 'cursor-not-allowed text-muted/40',
                    !disabled && !isSelected && 'hover:bg-mint',
                    isSelected && 'bg-brand text-white',
                    !isSelected && isToday && 'ring-1 ring-brand',
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>
          <div className="mt-2 flex items-center justify-between border-t border-line pt-2 text-sm font-bold">
            <button type="button" className="text-muted hover:text-ink" onClick={() => { onChange(''); setOpen(false); }}>Clear</button>
            <button
              type="button"
              className="text-brand hover:text-deep"
              onClick={() => { const t = toIso(today.getFullYear(), today.getMonth(), today.getDate()); setView(new Date(today.getFullYear(), today.getMonth(), 1)); if (!minIso || t >= minIso) pick(today.getDate()); }}
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

const toOption = (o) => (o != null && typeof o === 'object' ? o : { value: o, label: String(o) });

// Dropdown select styled to match the app (native <select> popovers render as an
// unthemed OS control and can't be restyled to match light/dark mode).
export function CustomSelect({ value, onChange, options, placeholder = 'Select', error, icon: Icon, disabled, className, 'aria-label': ariaLabel }) {
  const [open, setOpen] = useState(false);
  const ref = useOutsideClose(open, () => setOpen(false));
  const opts = options.map(toOption);
  const current = opts.find((o) => o.value === value);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => !disabled && setOpen((v) => !v)}
        disabled={disabled}
        aria-label={ariaLabel}
        className={cx('input flex items-center justify-between gap-2 text-left', error && 'border-red-500', className)}
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <span className={cx('flex min-w-0 items-center gap-2 truncate', !current && 'text-muted')}>
          {Icon && <Icon size={15} className="shrink-0 text-muted" />}
          {current ? current.label : placeholder}
        </span>
        <ChevronDown size={16} className={cx('shrink-0 text-muted transition-transform', open && 'rotate-180')} />
      </button>

      {open && (
        <ul role="listbox" className="anim-pop absolute left-0 top-[calc(100%+6px)] z-20 max-h-64 w-max min-w-full overflow-y-auto rounded-2xl bg-surface p-1 shadow-2xl ring-1 ring-line">
          {opts.length === 0 && <li className="px-3 py-2 text-sm text-muted">No options available</li>}
          {opts.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                role="option"
                aria-selected={o.value === value}
                onClick={() => { onChange(o.value); setOpen(false); }}
                className="flex w-full items-center justify-between gap-3 whitespace-nowrap rounded-xl px-3 py-2 text-left text-sm font-semibold hover:bg-mint"
              >
                {o.label}
                {o.value === value && <Check size={15} className="shrink-0 text-brand" />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
