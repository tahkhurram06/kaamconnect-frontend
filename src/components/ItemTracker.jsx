import { useState, useEffect } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { AlertTriangle, ArrowRight, Check } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useUI } from '../context/UIContext.jsx';
import { Badge, Button, EmptyState, Field, ImageInput, Modal, StatusBadge, Textarea, cx } from './ui.jsx';
import { fmtDate } from '../utils/format.js';

export const STAGES = ['Not Packed', 'Packed', 'Loaded', 'Delivered'];
// which stage a role may advance FROM: crew/driver handle packing and
// loading on-site, the customer only confirms final delivery
const CAN = { customer: [2], worker: [0, 1], driver: [1, 2], admin: [0, 1, 2] };
const NEXT_LABEL = ['Mark packed', 'Mark loaded', 'Confirm delivered'];

function ItemCard({ item, role }) {
  const { updateItem, reportDamage } = useApp();
  const { toast } = useUI();
  const [open, setOpen] = useState(false);
  const [f, setF] = useState({ note: '', before: null, after: null });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  // mirrors the item prop, but overridden with the server's response right
  // after a successful change so the card reflects it without a page reload
  const [data, setData] = useState(item);
  useEffect(() => { setData(item); }, [item]);

  const canAdvance = data.stage < 3 && CAN[role]?.includes(data.stage);
  const advance = async () => {
    setBusy(true);
    try {
      const updated = await updateItem(data.id, { stage: data.stage + 1 });
      setData(updated);
      toast.success(`${updated.name} is now ${STAGES[updated.stage]}.`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not update this item.');
    } finally {
      setBusy(false);
    }
  };
  const submit = async () => {
    if (f.note.trim().length < 5) return setErr('Describe the damage in at least 5 characters.');
    setBusy(true);
    try {
      const updated = await reportDamage(data.id, f);
      setData(updated);
      setOpen(false); setF({ note: '', before: null, after: null }); setErr('');
      toast.success('Damage report sent to our team.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not send damage report.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="card anim-up flex flex-col gap-3">
      <div className="flex items-start gap-3">
        <div className="rounded-xl border border-line bg-white p-1.5"><QRCodeSVG value={`KAAMCONNECT:${data.id}`} size={64} fgColor="#0B3F34" /></div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-extrabold">{data.name}</p>
          <p className="text-xs text-muted">{data.category}</p>
          <p className="mt-1 font-mono text-xs font-bold text-brand">{data.id}</p>
          {data.fragile && <Badge tone="amber" className="mt-1">Fragile</Badge>}
        </div>
      </div>
      <ol className="grid grid-cols-3 gap-1 text-center text-[11px] font-bold" aria-label="Item progress">
        {STAGES.slice(1).map((s, i) => {
          const on = data.stage >= i + 1;
          return <li key={s} className={cx('rounded-lg py-1.5', on ? 'bg-brand text-white' : 'bg-line text-muted', data.stage === i && 'anim-pulse')}>{on && <Check size={11} className="mr-0.5 inline" aria-hidden="true" />}{s}</li>;
        })}
      </ol>
      {data.damage && (
        <div className="anim-shake rounded-xl bg-sand p-3 text-xs">
          <div className="mb-1 flex items-center justify-between"><b className="flex items-center gap-1"><AlertTriangle size={13} /> Damage report</b><StatusBadge status={data.damage.status} /></div>
          <p className="text-amber-950 dark:text-amber-100">{data.damage.note}</p>
          {(data.damage.before || data.damage.after) && (
            <div className="mt-2 grid grid-cols-2 gap-2">
              {[['Before', data.damage.before], ['After', data.damage.after]].map(([l, src]) => src && <figure key={l}><img src={src} alt={`${l} photo`} className="h-20 w-full rounded-lg object-cover" /><figcaption className="mt-0.5 text-center">{l}</figcaption></figure>)}
            </div>
          )}
          {data.damage.reportedAt && <p className="mt-1 text-muted">Reported {fmtDate(data.damage.reportedAt)}</p>}
        </div>
      )}
      <div className="mt-auto flex flex-wrap gap-2">
        {canAdvance && <Button size="sm" icon={ArrowRight} disabled={busy} onClick={advance}>{NEXT_LABEL[data.stage]}</Button>}
        {!data.damage && data.stage > 0 && role !== 'admin' && <Button size="sm" variant="outline" icon={AlertTriangle} disabled={busy} onClick={() => setOpen(true)}>Report damage</Button>}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title={`Report damage: ${data.name}`} footer={<><Button variant="ghost" onClick={() => setOpen(false)}>Cancel</Button><Button disabled={busy} onClick={submit}>{busy ? 'Sending...' : 'Send report'}</Button></>}>
        <div className="grid gap-4">
          <Field label="What happened?" error={err}><Textarea value={f.note} onChange={(e) => setF({ ...f, note: e.target.value })} placeholder="Describe the damage" /></Field>
          <ImageInput label="Before photo (optional)" value={f.before} onChange={(v) => setF({ ...f, before: v })} onError={toast.error} />
          <ImageInput label="After photo (optional)" value={f.after} onChange={(v) => setF({ ...f, after: v })} onError={toast.error} />
        </div>
      </Modal>
    </div>
  );
}

export default function ItemTracker({ items, role }) {
  if (!items.length) return <EmptyState title="No items found" text="Items appear here after a booking is created with an inventory." />;
  return <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{items.map((i) => <ItemCard key={i.id} item={i} role={role} />)}</div>;
}
