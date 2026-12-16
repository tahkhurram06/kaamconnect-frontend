import { useEffect, useState } from 'react';
import { Bell, BellOff, BellRing } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useUI } from '../context/UIContext.jsx';
import { Button, Card } from './ui.jsx';
import { disablePush, enablePush, isIos, isStandalone, pushState, pushSupported } from '../services/push.js';

// "Get alerts on this phone": subscribes this browser to push notifications so
// new jobs and booking changes show up even when KaamConnect is closed.
// Hidden when the browser can't do push, or the server has push switched off.
export default function PushAlerts() {
  const { user } = useApp();
  const { toast } = useUI();
  const [state, setState] = useState(null); // null while checking
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let live = true;
    pushState().then((s) => live && setState(s));
    return () => { live = false; };
  }, []);

  const turnOn = async () => {
    setBusy(true);
    try {
      const next = await enablePush();
      setState(next);
      if (next === 'on') toast.success('Alerts are on for this browser.');
      else if (next === 'blocked') toast.error('Alerts are blocked. Allow notifications for this site in your browser settings.');
    } catch {
      toast.error('Could not turn on alerts. Please try again.');
    } finally {
      setBusy(false);
    }
  };
  const turnOff = async () => {
    setBusy(true);
    try {
      setState(await disablePush());
      toast.info('Alerts are off for this browser.');
    } catch {
      toast.error('Could not turn off alerts. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (!state || state === 'unavailable') return null;

  // iPhone/iPad only get push once the site is on the Home Screen
  if (isIos() && !isStandalone()) {
    return (
      <Card className="flex items-start gap-3 text-sm">
        <Bell className="mt-0.5 shrink-0 text-brand" size={20} />
        <p>
          <b>Get alerts on your iPhone.</b> Tap the Share button, choose <b>Add to Home Screen</b>, then open KaamConnect from your
          Home Screen and turn alerts on here.
        </p>
      </Card>
    );
  }
  if (state === 'unsupported' || !pushSupported()) return null;

  if (state === 'on') {
    return (
      <Card className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <p className="flex items-center gap-2 font-semibold"><BellRing size={18} className="text-brand" /> Alerts are on for this browser.</p>
        <Button size="sm" variant="ghost" icon={BellOff} disabled={busy} onClick={turnOff}>Turn off</Button>
      </Card>
    );
  }

  if (state === 'blocked') {
    return (
      <Card className="flex items-start gap-3 text-sm">
        <BellOff className="mt-0.5 shrink-0 text-muted" size={20} />
        <p>
          <b>Alerts are blocked.</b> Allow notifications for this site in your browser settings (the lock icon next to the address),
          then reload this page.
        </p>
      </Card>
    );
  }

  const partner = user?.role === 'worker' || user?.role === 'driver';
  return (
    <Card className="flex flex-wrap items-center justify-between gap-3">
      <div className="flex items-start gap-3">
        <Bell className="mt-0.5 shrink-0 text-brand" size={20} />
        <div>
          <p className="font-extrabold">Get alerts on this phone</p>
          <p className="text-sm text-muted">
            {partner
              ? 'New jobs and changes pop up straight away, even when KaamConnect is closed.'
              : 'Booking updates pop up straight away, even when KaamConnect is closed.'}
          </p>
        </div>
      </div>
      <Button size="sm" icon={Bell} disabled={busy} onClick={turnOn}>{busy ? 'Turning on...' : 'Turn on alerts'}</Button>
    </Card>
  );
}
