import { useState, useEffect } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { Button, EmptyState, Skeleton, cx } from '../../components/ui.jsx';
import { fmtDate } from '../../utils/format.js';
import PushAlerts from '../../components/PushAlerts.jsx';

export default function Notifications() {
  const { getMyNotifications, markRead, markAllRead } = useApp();
  const { toast } = useUI();
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const load = () =>
    getMyNotifications()
      .then((l) => { setList(l); setLoadError(false); })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  if (loading) return <Skeleton />;
  if (loadError) {
    return (
      <EmptyState
        title="Couldn't load notifications"
        text="Something went wrong talking to the server. Please try again."
        action={<Button onClick={() => { setLoading(true); load(); }}>Retry</Button>}
      />
    );
  }

  const unread = list.filter((n) => !n.read).length;
  const sorted = [...list].sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const onMarkRead = async (id) => {
    try { await markRead(id); load(); } catch (error) { toast.error(error.response?.data?.message || 'Could not update notification.'); }
  };
  const onMarkAllRead = async () => {
    try { await markAllRead(); load(); } catch (error) { toast.error(error.response?.data?.message || 'Could not update notifications.'); }
  };

  return (
    <div className="mx-auto grid max-w-2xl gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-2xl font-extrabold">Notifications</h1><p className="text-sm text-muted">{unread} unread</p></div><Button variant="outline" size="sm" icon={CheckCheck} disabled={!unread} onClick={onMarkAllRead}>Mark all read</Button></div>
      <PushAlerts />
      {sorted.length === 0 ? <EmptyState icon={Bell} title="You are all caught up" text="Updates about bookings, jobs and verification appear here." /> : sorted.map((n) => (
        <button key={n.id} onClick={() => onMarkRead(n.id)} className={cx('card anim-up flex gap-3 text-left transition hover:-translate-y-0.5', !n.read && 'ring-2 ring-gold/60')}>
          <span className={cx('mt-1 h-2.5 w-2.5 shrink-0 rounded-full', n.read ? 'bg-line' : 'anim-pulse bg-gold')} />
          <span className="min-w-0"><b className="block">{n.title}</b><span className="block text-sm text-muted">{n.body}</span><span className="mt-1 block text-xs text-muted">{fmtDate(n.createdAt)}</span></span>
        </button>
      ))}
    </div>
  );
}