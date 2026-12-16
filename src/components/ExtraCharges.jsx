import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useUI } from '../context/UIContext.jsx';
import { Badge, Button, Card, Field, Input, Modal, Textarea } from './ui.jsx';
import { pkr } from '../utils/format.js';

const MAX_AMOUNT = 50000;
const TONE = { Pending: 'amber', Approved: 'green', Declined: 'red', Cancelled: 'gray' };

// Extra charges on a booking. On moving day the driver/crew can ask for more
// (extra stairs, heavier items...); the amount only counts towards what the
// customer owes once the customer approves it here.
export default function ExtraCharges({ booking: b, canRequest, onChanged }) {
  const { user, requestExtraCharge, respondExtraCharge } = useApp();
  const { toast, confirm } = useUI();
  const [form, setForm] = useState(null); // null = closed
  const [busy, setBusy] = useState(false);

  const charges = b.extraCharges || [];
  const isCustomer = b.customerId === user.id;
  const hasPending = charges.some((c) => c.status === 'Pending');
  if (!charges.length && !canRequest) return null;

  const run = async (fn, okMessage, failMessage) => {
    setBusy(true);
    try {
      await fn();
      toast.success(okMessage);
      return true;
    } catch (error) {
      toast.error(error.response?.data?.message || failMessage);
      return false;
    } finally {
      setBusy(false);
      onChanged();
    }
  };

  const send = async () => {
    const amount = Number(form.amount);
    if (!Number.isInteger(amount) || amount < 1 || amount > MAX_AMOUNT)
      return toast.error(`Enter a whole amount between Rs 1 and ${pkr(MAX_AMOUNT)}.`);
    const reason = form.reason.trim();
    if (reason.length < 5) return toast.error('Explain the reason in at least 5 characters.');
    const ok = await run(() => requestExtraCharge(b.id, amount, reason), 'Sent to the customer.', 'Could not send the request.');
    if (ok) setForm(null);
  };

  const answer = async (c, decision) => {
    if (decision === 'decline') {
      const sure = await confirm({
        title: 'Decline this extra charge?',
        message: `${pkr(c.amount)} for "${c.reason}" will not be added to your total. The team and our staff are told.`,
        danger: true,
        confirmLabel: 'Decline',
      });
      if (!sure) return;
    }
    const done = { approve: 'Extra charge approved.', decline: 'Extra charge declined.', cancel: 'Request withdrawn.' }[decision];
    run(() => respondExtraCharge(b.id, c.id, decision), done, 'Could not update this extra charge.');
  };

  return (
    <Card className="grid gap-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <p className="font-extrabold">Extra charges</p>
        {canRequest && (
          <Button size="sm" variant="ghost" icon={PlusCircle} disabled={hasPending} onClick={() => setForm({ amount: '', reason: '' })}>
            Request
          </Button>
        )}
      </div>

      {canRequest && hasPending && (
        <p className="text-xs text-muted">Waiting for the customer to answer your request.</p>
      )}
      {!charges.length && <p className="text-muted">Nothing extra so far. You'll be asked here before anything is added.</p>}

      <ul className="grid gap-3">
        {charges.map((c) => (
          <li key={c.id} className="rounded-xl border border-line p-3">
            <div className="flex items-center justify-between gap-2">
              <b className="whitespace-nowrap text-base">{pkr(c.amount)}</b>
              <Badge tone={TONE[c.status]}>{c.status === 'Cancelled' ? 'Withdrawn' : c.status}</Badge>
            </div>
            <p className="mt-1">{c.reason}</p>
            <p className="mt-1 text-xs text-muted">Asked by {c.requestedBy?.name || 'the team'}</p>
            {c.status === 'Pending' && isCustomer && (
              <div className="mt-3 flex gap-2">
                <Button size="sm" disabled={busy} onClick={() => answer(c, 'approve')}>Approve</Button>
                <Button size="sm" variant="ghost" disabled={busy} onClick={() => answer(c, 'decline')}>Decline</Button>
              </div>
            )}
            {c.status === 'Pending' && c.requestedById === user.id && (
              <Button size="sm" variant="ghost" className="mt-3" disabled={busy} onClick={() => answer(c, 'cancel')}>
                Withdraw request
              </Button>
            )}
          </li>
        ))}
      </ul>

      <Modal
        open={!!form}
        onClose={() => setForm(null)}
        title="Request an extra charge"
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setForm(null)}>Cancel</Button>
            <Button size="sm" disabled={busy} onClick={send}>{busy ? 'Sending...' : 'Send to customer'}</Button>
          </>
        }
      >
        {form && (
          <div className="grid gap-4">
            <p className="text-sm text-muted">
              The customer sees this and chooses to approve or decline. It is only added to their total if they approve.
            </p>
            <Field label="Amount (Rs)">
              <Input
                inputMode="numeric"
                placeholder="e.g. 1500"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: e.target.value.replace(/\D/g, '') })}
              />
            </Field>
            <Field label="Reason" hint="Be specific, e.g. extra two flights of stairs.">
              <Textarea rows={3} maxLength={200} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
            </Field>
          </div>
        )}
      </Modal>
    </Card>
  );
}
