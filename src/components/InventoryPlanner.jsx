import { useState } from 'react';
import { Plus, Minus, Trash2, Sparkles, Boxes, AlertTriangle, Truck, ClipboardCheck } from 'lucide-react';
import { CATALOG, CATEGORIES, plan } from '../services/planner.js';
import { Badge, Button, Card, EmptyState, Field, Input, Select, cx } from './ui.jsx';

export default function InventoryPlanner({ value, onChange, showChecklist = true }) {
  const [pick, setPick] = useState('');
  const [custom, setCustom] = useState({ name: '', category: 'Other', fragile: false });
  const [done, setDone] = useState({});
  const [err, setErr] = useState('');
  const p = plan(value);

  const add = (item) => {
    const i = value.findIndex((v) => v.name === item.name);
    onChange(i >= 0 ? value.map((v, n) => (n === i ? { ...v, qty: v.qty + 1 } : v)) : [...value, { ...item, qty: 1 }]);
  };
  const addCatalog = () => { const c = CATALOG.find((x) => x.name === pick); if (c) { add(c); setPick(''); } };
  const addCustom = () => {
    if (custom.name.trim().length < 2) return setErr('Enter an item name (at least 2 letters).');
    setErr('');
    add({ name: custom.name.trim(), category: custom.category, fragile: custom.fragile, units: 1, boxes: custom.fragile ? 1 : 0 });
    setCustom({ name: '', category: 'Other', fragile: false });
  };
  const qty = (name, d) => onChange(value.map((v) => (v.name === name ? { ...v, qty: Math.max(0, v.qty + d) } : v)).filter((v) => v.qty > 0));

  return (
    <div className="grid gap-5">
      <p className="flex items-start gap-2 rounded-2xl bg-sand px-4 py-3 text-sm text-amber-950 dark:text-amber-100"><Sparkles size={18} className="mt-0.5 shrink-0" aria-hidden="true" /> Estimated planning assistant. It uses simple rules, not a real AI model, so treat the numbers as a guide.</p>
      <div className="grid gap-5 lg:grid-cols-5">
        <div className="grid content-start gap-4 lg:col-span-2">
          <Card>
            <Field label="Add from common items">
              <div className="flex gap-2">
                <Select value={pick} onChange={(e) => setPick(e.target.value)} aria-label="Common items"><option value="">Choose an item</option>{CATALOG.map((c) => <option key={c.name}>{c.name}</option>)}</Select>
                <Button icon={Plus} onClick={addCatalog} disabled={!pick} aria-label="Add item" />
              </div>
            </Field>
          </Card>
          <Card className="grid gap-3">
            <p className="font-bold">Add a custom item</p>
            <Field label="Item name" error={err}><Input value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} placeholder="e.g. Study desk" /></Field>
            <Field label="Category"><Select value={custom.category} onChange={(e) => setCustom({ ...custom, category: e.target.value })}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</Select></Field>
            <label className="flex items-center gap-2 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-brand" checked={custom.fragile} onChange={(e) => setCustom({ ...custom, fragile: e.target.checked })} /> Fragile item</label>
            <Button variant="outline" icon={Plus} onClick={addCustom}>Add custom item</Button>
          </Card>
        </div>
        <div className="grid content-start gap-4 lg:col-span-3">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[[ClipboardCheck, 'Items', p.count], [Boxes, 'Boxes needed', p.boxes], [AlertTriangle, 'Fragile', p.fragile], [Truck, 'Suggested vehicle', value.length ? p.vehicle.name : '-']].map(([I, l, v]) => (
              <div key={l} className="rounded-2xl bg-surface p-3 shadow-sm"><I size={18} className="text-brand" aria-hidden="true" /><p className="mt-1 text-xs text-muted">{l}</p><p className="text-lg font-extrabold leading-tight">{v}</p></div>
            ))}
          </div>
          {value.length === 0 ? <EmptyState icon={Boxes} title="No items yet" text="Add furniture and household items to get box and vehicle estimates." /> : (
            <Card className="divide-y divide-line p-0">
              {value.map((v) => (
                <div key={v.name} className="grid gap-2 px-4 py-3 sm:flex sm:flex-wrap sm:items-center sm:gap-3">
                  <div className="min-w-0 flex-1"><p className="break-words font-bold">{v.name}</p><p className="text-xs text-muted">{v.category}</p></div>
                  <div className="flex flex-wrap items-center gap-2">
                    {v.fragile && <Badge tone="amber">Fragile</Badge>}
                    <div className="flex items-center gap-1">
                      <button aria-label={`Decrease ${v.name}`} onClick={() => qty(v.name, -1)} className="grid h-9 w-9 place-items-center rounded-lg bg-mint">{v.qty === 1 ? <Trash2 size={15} /> : <Minus size={15} />}</button>
                      <span className="w-7 text-center font-extrabold">{v.qty}</span>
                      <button aria-label={`Increase ${v.name}`} onClick={() => qty(v.name, 1)} className="grid h-9 w-9 place-items-center rounded-lg bg-mint"><Plus size={15} /></button>
                    </div>
                    <button aria-label={`Toggle fragile ${v.name}`} onClick={() => onChange(value.map((x) => (x.name === v.name ? { ...x, fragile: !x.fragile } : x)))} className={cx('shrink-0 rounded-lg px-2 py-1 text-xs font-bold', v.fragile ? 'bg-gold/30' : 'bg-line')}>{v.fragile ? 'Unmark' : 'Mark fragile'}</button>
                  </div>
                </div>
              ))}
            </Card>
          )}
          {showChecklist && value.length > 0 && (
            <Card>
              <p className="mb-2 font-extrabold">Your moving checklist</p>
              <ul className="grid gap-1">
                {p.checklist.map((c) => (
                  <li key={c}><label className="flex items-start gap-2 py-1 text-sm"><input type="checkbox" className="mt-0.5 h-4 w-4 accent-brand" checked={!!done[c]} onChange={() => setDone({ ...done, [c]: !done[c] })} /><span className={done[c] ? 'text-muted line-through' : ''}>{c}</span></label></li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
