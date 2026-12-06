import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react';
import { Modal, Button } from '../components/ui.jsx';

const UICtx = createContext(null);
export const useUI = () => useContext(UICtx);

const ICON = { success: CheckCircle2, error: AlertTriangle, info: Info };
const TONE = { success: 'bg-brand text-white', error: 'bg-red-700 text-white', info: 'bg-deep text-white' };

const getInitialTheme = () => {
  const saved = localStorage.getItem('kc_theme');
  if (saved === 'light' || saved === 'dark') return saved;
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
};

export function UIProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const [dlg, setDlg] = useState(null);
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('kc_theme', theme);
  }, [theme]);

  const toggleTheme = useCallback((event) => {
    const flip = () => setTheme((t) => (t === 'dark' ? 'light' : 'dark'));

    const x = event?.clientX;
    const y = event?.clientY;
    if (typeof document.startViewTransition !== 'function' || typeof x !== 'number' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) {
      flip();
      return;
    }

    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y),
    );

    const transition = document.startViewTransition(flip);
    transition.ready.then(() => {
      document.documentElement.animate(
        { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${endRadius}px at ${x}px ${y}px)`] },
        { duration: 600, easing: 'ease-in-out', pseudoElement: '::view-transition-new(root)' },
      );
    });
  }, []);

  const toast = useMemo(() => {
    const push = (type, msg) => {
      const id = Math.random();
      setToasts((t) => [...t, { id, type, msg }]);
      setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3800);
    };
    return { success: (m) => push('success', m), error: (m) => push('error', m), info: (m) => push('info', m) };
  }, []);

  const confirm = useCallback((o) => new Promise((res) => setDlg({ ...o, res })), []);
  const close = (v) => { dlg?.res(v); setDlg(null); };

  return (
    <UICtx.Provider value={{ toast, confirm, theme, toggleTheme }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed bottom-4 right-4 z-[60] flex max-w-[92vw] flex-col gap-2">
        {toasts.map((t) => {
          const I = ICON[t.type];
          return (
            <div key={t.id} role="status" className={`anim-up pointer-events-auto flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold shadow-xl ${TONE[t.type]}`}>
              <I size={18} aria-hidden="true" /> {t.msg}
            </div>
          );
        })}
      </div>
      <Modal open={!!dlg} onClose={() => close(false)} title={dlg?.title || 'Are you sure?'}
        footer={<><Button variant="ghost" onClick={() => close(false)}>Cancel</Button><Button variant={dlg?.danger ? 'danger' : 'primary'} onClick={() => close(true)}>{dlg?.confirmLabel || 'Confirm'}</Button></>}>
        <p className="text-muted">{dlg?.message}</p>
      </Modal>
    </UICtx.Provider>
  );
}
