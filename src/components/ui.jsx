import { useEffect, useState } from 'react';
import { X, Search, ChevronLeft, ChevronRight, Inbox, Star, Truck, Package, Boxes, Users, Camera, Eye, EyeOff } from 'lucide-react';
import { fileToDataUrl } from '../utils/image.js';
import { initials } from '../utils/format.js';
import { CustomSelect } from './Pickers.jsx';

export const cx = (...a) => a.filter(Boolean).join(' ');
export const SERVICE_ICON = { loading: Package, unloading: Package, packing: Boxes, unpacking: Boxes, labour: Users, transport: Truck };

// A user's profile photo, falling back to their initials when they haven't set one.
export function Avatar({ src, name, size = 40, tone = 'bg-brand text-white', className }) {
  return src ? (
    <img
      src={src}
      alt={name || 'Profile photo'}
      className={cx('shrink-0 rounded-full object-cover', className)}
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      className={cx('grid shrink-0 place-items-center rounded-full font-extrabold', tone, className)}
      style={{ width: size, height: size, fontSize: Math.max(11, size * 0.35) }}
    >
      {initials(name)}
    </span>
  );
}

export function Button({ variant = 'primary', size, icon: Icon, className, children, ...p }) {
  return (
    <button type="button" className={cx('btn', 'btn-' + variant, size === 'sm' && 'btn-sm', className)} {...p}>
      {Icon && <Icon size={size === 'sm' ? 15 : 18} aria-hidden="true" />}
      {children}
    </button>
  );
}

export const Card = ({ className, children, ...p }) => <div className={cx('card', className)} {...p}>{children}</div>;

const TONES = {
  green: 'bg-emerald-100 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200',
  amber: 'bg-gold/25 text-amber-950 dark:text-amber-100',
  red: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-300',
  gray: 'bg-stone-200 text-stone-700 dark:bg-stone-700 dark:text-stone-200',
  mint: 'bg-mint text-deep dark:text-ink', deep: 'bg-deep text-white',
};
export const Badge = ({ tone = 'gray', children, className }) => (
  <span className={cx('inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold', TONES[tone], className)}>{children}</span>
);
const STATUS_TONE = {
  Pending: 'amber', Confirmed: 'mint', Assigned: 'mint', 'In Progress': 'deep', Completed: 'green', Cancelled: 'red',
  Verified: 'green', 'Pending Review': 'amber', Rejected: 'red', 'Not Submitted': 'gray',
  Open: 'amber', 'In Review': 'mint', Resolved: 'green', Reported: 'amber', 'Under Review': 'mint',
  Active: 'green', Blocked: 'red', Delivered: 'green', Loaded: 'mint', Packed: 'mint', 'Not Packed': 'gray',
};
export const StatusBadge = ({ status }) => <Badge tone={STATUS_TONE[status] || 'gray'}>{status}</Badge>;

export function Field({ label, error, hint, children, className }) {
  return (
    <label className={cx('block', className)}>
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      {children}
      {hint && !error && <span className="mt-1 block text-xs text-muted">{hint}</span>}
      {error && <span role="alert" className="mt-1 block text-xs font-bold text-red-700 dark:text-red-400">{error}</span>}
    </label>
  );
}
export const Input = ({ className, ...p }) => <input className={cx('input', className)} {...p} />;
export function PasswordInput({ className, ...p }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <input type={show ? 'text' : 'password'} className={cx('input pr-11', className)} {...p} />
      <button
        type="button"
        onClick={() => setShow((v) => !v)}
        aria-label={show ? 'Hide password' : 'Show password'}
        className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-ink"
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  );
}
export const Select = ({ className, children, ...p }) => <select className={cx('input', className)} {...p}>{children}</select>;
export const Textarea = ({ className, ...p }) => <textarea className={cx('input', className)} {...p} />;

// popups: let dropdowns and calendars inside extend past the panel instead of
// being clipped by its scroll area; only for short content.
export function Modal({ open, onClose, title, children, footer, wide, popups }) {
  useEffect(() => {
    if (!open) return;
    const h = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-deep/50 sm:items-center sm:p-4" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div role="dialog" aria-modal="true" aria-label={title} className={cx('anim-pop w-full rounded-t-3xl bg-surface p-6 shadow-2xl sm:rounded-3xl', popups ? 'overflow-visible' : 'max-h-[92vh] overflow-y-auto', wide ? 'sm:max-w-2xl' : 'sm:max-w-md')}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-lg font-extrabold">{title}</h2>
          <button onClick={onClose} aria-label="Close" className="grid h-9 w-9 shrink-0 place-items-center rounded-full hover:bg-mint"><X size={18} /></button>
        </div>
        {children}
        {footer && <div className="mt-5 flex flex-wrap justify-end gap-2">{footer}</div>}
      </div>
    </div>
  );
}

export function EmptyState({ icon: Icon = Inbox, title, text, action }) {
  return (
    <div className="grid place-items-center rounded-3xl border-2 border-dashed border-line bg-surface/60 px-6 py-12 text-center">
      <span className="mb-3 grid h-14 w-14 place-items-center rounded-full bg-mint text-brand"><Icon size={26} /></span>
      <p className="font-extrabold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-muted">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function Skeleton({ rows = 3 }) {
  return (
    <div className="grid gap-4" aria-busy="true" aria-label="Loading">
      <div className="skeleton h-24" />
      <div className="grid gap-4 sm:grid-cols-3">{Array.from({ length: rows }).map((_, i) => <div key={i} className="skeleton h-28" />)}</div>
      <div className="skeleton h-56" />
    </div>
  );
}

export function Stat({ icon: Icon, label, value, tone = 'brand' }) {
  return (
    <div className="card anim-up flex items-center gap-4">
      <span className={cx('grid h-12 w-12 shrink-0 place-items-center rounded-2xl', tone === 'gold' ? 'bg-sand text-amber-800 dark:text-amber-200' : 'bg-mint text-brand')}><Icon size={22} /></span>
      <div className="min-w-0"><p className="text-sm text-muted">{label}</p><p className="truncate text-2xl font-extrabold">{value}</p></div>
    </div>
  );
}

export const Tabs = ({ tabs, value, onChange }) => (
  <div role="tablist" className="flex gap-1 overflow-x-auto rounded-2xl bg-surface p-1 shadow-sm">
    {tabs.map((t) => (
      <button key={t.id} role="tab" aria-selected={value === t.id} onClick={() => onChange(t.id)}
        className={cx('whitespace-nowrap rounded-xl px-4 py-2 text-sm font-bold transition', value === t.id ? 'bg-brand text-white' : 'text-muted hover:bg-mint')}>{t.label}</button>
    ))}
  </div>
);

export const Progress = ({ value }) => (
  <div className="h-2.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
    <div className="anim-fill h-full rounded-full bg-brand" style={{ width: value + '%' }} />
  </div>
);

export const Switch = ({ checked, onChange, label }) => (
  <button role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)} className="relative inline-flex h-8 w-14 shrink-0 items-center rounded-full transition" style={{ background: checked ? 'var(--color-brand)' : 'var(--color-input-border)' }}>
    <span className="absolute h-6 w-6 rounded-full bg-white shadow transition-all" style={{ left: checked ? 28 : 4 }} />
  </button>
);

export function Stars({ value = 0, onChange, size = 18 }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => {
        const star = <Star size={size} className={n <= Math.round(value) ? 'fill-gold text-gold' : 'text-stone-300 dark:text-stone-600'} />;
        return onChange ? <button key={n} type="button" onClick={() => onChange(n)} aria-label={`${n} star`}>{star}</button> : <span key={n}>{star}</span>;
      })}
    </span>
  );
}

export const Logo = ({ light }) => (
  <span className="inline-flex items-center gap-2 text-lg font-extrabold tracking-tight">
    <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white"><Truck size={18} /></span>
    <span className={light ? 'text-white' : 'text-deep'}>Kaam<span className="text-gold">Connect</span></span>
  </span>
);

export const Head = ({ eyebrow, title, sub, center }) => (
  <div className={cx('mb-8', center && 'mx-auto max-w-2xl text-center')}>
    {eyebrow && <p className="mb-2 text-xs font-extrabold uppercase tracking-widest text-brand">{eyebrow}</p>}
    <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-deep sm:text-4xl">{title}</h2>
    {sub && <p className="mt-3 text-muted">{sub}</p>}
  </div>
);

// documents like the CNIC need to stay legible for the admin reviewing them,
// so they get a much larger cap than the 480px default used for small previews
export function ImageInput({ label, value, onChange, onError, max = 1280 }) {
  const pick = async (e) => {
    try { onChange(await fileToDataUrl(e.target.files[0], max)); } catch (err) { onError?.(err.message); }
    e.target.value = '';
  };
  return (
    <div>
      <span className="mb-1 block text-sm font-semibold">{label}</span>
      <div className="flex items-center gap-3">
        <div className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-surface text-muted">
          {value ? <img src={value} alt={label} className="h-full w-full object-cover" /> : <Camera size={22} />}
        </div>
        <div className="flex flex-col gap-1">
          <label className="btn btn-outline btn-sm cursor-pointer">Choose image<input type="file" accept="image/*" className="sr-only" onChange={pick} /></label>
          {value && <button type="button" className="text-left text-xs font-bold text-red-700 dark:text-red-400" onClick={() => onChange(null)}>Remove</button>}
        </div>
      </div>
    </div>
  );
}

export function DataTable({ columns, rows, searchKeys = [], filter, pageSize = 6, onRowClick, empty = 'No records found' }) {
  const [q, setQ] = useState('');
  const [f, setF] = useState('all');
  const [page, setPage] = useState(1);
  const list = rows.filter((r) => (!filter || f === 'all' || String(r[filter.key]) === f) && (!q || searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(q.toLowerCase()))));
  const pages = Math.max(1, Math.ceil(list.length / pageSize));
  const cur = Math.min(page, pages);
  const slice = list.slice((cur - 1) * pageSize, cur * pageSize);
  return (
    <div>
      <div className="mb-3 flex flex-wrap gap-2">
        {searchKeys.length > 0 && (
          <div className="relative min-w-[200px] flex-1">
            <Search size={16} className="absolute left-3 top-3.5 text-muted" aria-hidden="true" />
            <input className="input pl-9" placeholder="Search..." aria-label="Search" value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} />
          </div>
        )}
        {filter && (
          <CustomSelect
            className="w-auto"
            aria-label="Filter"
            value={f}
            onChange={(v) => { setF(v); setPage(1); }}
            options={[{ value: 'all', label: filter.label || 'All' }, ...filter.options.map((o) => ({ value: o, label: o }))]}
          />
        )}
      </div>
      {slice.length === 0 ? <EmptyState title={empty} text="Try changing the search or filter." /> : (
        <>
          <div className="overflow-x-auto rounded-2xl bg-surface shadow-[0_6px_20px_rgba(11,63,52,.08)]">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead className="bg-mint/60 text-xs uppercase tracking-wide text-muted">
                <tr>{columns.map((c) => <th key={c.key} className="px-4 py-3 font-bold">{c.label}</th>)}</tr>
              </thead>
              <tbody>
                {slice.map((r, i) => (
                  <tr key={r.id ?? i} tabIndex={onRowClick ? 0 : undefined} onClick={() => onRowClick?.(r)} onKeyDown={(e) => e.key === 'Enter' && onRowClick?.(r)}
                    className={cx('border-t border-line', onRowClick && 'cursor-pointer hover:bg-mint/40')}>
                    {columns.map((c) => <td key={c.key} className="px-4 py-3 align-middle">{c.render ? c.render(r) : r[c.key]}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-1.5 text-xs text-muted sm:hidden">Swipe sideways to see more columns →</p>
        </>
      )}
      {list.length > pageSize && (
        <div className="mt-3 flex items-center justify-between text-sm">
          <span className="text-muted">{list.length} results</span>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" icon={ChevronLeft} disabled={cur === 1} onClick={() => setPage(cur - 1)} aria-label="Previous page" />
            <span className="font-bold">{cur} / {pages}</span>
            <Button variant="outline" size="sm" icon={ChevronRight} disabled={cur === pages} onClick={() => setPage(cur + 1)} aria-label="Next page" />
          </div>
        </div>
      )}
    </div>
  );
}
