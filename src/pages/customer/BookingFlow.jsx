import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Check, ChevronLeft, ChevronRight, Clock, Save, Home as HomeIcon, Map, Truck } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { useLocalStorage } from '../../hooks/useLocalStorage.js';
import InventoryPlanner from '../../components/InventoryPlanner.jsx';
import LocationPicker from '../../components/LocationPicker.jsx';
import { DatePicker, CustomSelect } from '../../components/Pickers.jsx';
import { Button, Card, Field, Input, SERVICE_ICON, Textarea, cx } from '../../components/ui.jsx';
import { SIZES, SIZE_WORKERS, VEHICLES, estimate } from '../../services/pricing.js';
import { plan } from '../../services/planner.js';
import { fmtDate, fmtTime, haversineKm, isoDay, pad, pkr } from '../../utils/format.js';

const STEPS = ['Pickup', 'Destination', 'House size', 'Services', 'Date & time', 'Inventory', 'Price', 'Review'];
const FLOORS = ['Ground', '1st', '2nd', '3rd', '4th', '5th or higher'];
const TIMES = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'];
const blank = { pickup: '', pickupCoords: null, pickupFloor: 'Ground', dropoff: '', dropCoords: null, dropFloor: 'Ground', distanceKm: 10, houseSize: '', services: [], femaleOnly: false, date: '', time: '', vehicle: null };

export default function BookingFlow() {
  const { user, createBooking, getServices, getSettings } = useApp();
  const { toast } = useUI();
  const nav = useNavigate();
  const [q] = useSearchParams();
  const [draft, setDraft] = useLocalStorage('kc_draft_' + user.id, null);
  // scoped per user so a different account on the same browser never inherits
  // someone else's inventory; first visit migrates whatever the anonymous
  // pre-login planner (PlannerPage.jsx) had saved under the shared key
  const [inventory, setInventory] = useLocalStorage('kc_planner_items_' + user.id, () => {
    try {
      const legacy = localStorage.getItem('kc_planner_items');
      if (legacy) {
        localStorage.removeItem('kc_planner_items');
        return JSON.parse(legacy);
      }
    } catch {
      /* ignore */
    }
    return [];
  });
  const [services, setServices] = useState([]);
  const [settings, setSettings] = useState({ platformFeePct: 8, perKm: 120 });
  const [d, setD] = useState(() => {
    const mode = q.get('mode');
    const pre = mode === 'labour' ? ['labour', 'loading', 'unloading'] : mode === 'transport' ? ['transport'] : [];
    const size = q.get('size');
    // a vehicle and distance picked on the transport quote page carry into the booking
    const vehicle = VEHICLES.some((v) => v.id === q.get('vehicle')) ? q.get('vehicle') : null;
    const km = Math.round(+q.get('km'));
    return { ...blank, ...(draft || {}), ...(pre.length ? { services: pre } : {}), ...(SIZES.includes(size) ? { houseSize: size } : {}), ...(vehicle ? { vehicle } : {}), ...(km >= 1 && km <= 1500 ? { distanceKm: km } : {}) };
  });
  const [step, setStep] = useState(0);
  const [e, setE] = useState({});
  const [agree, setAgree] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [picking, setPicking] = useState(null);
  const set = (k, v) => setD((x) => ({ ...x, [k]: v }));
  const setLocation = (kind, { address, coords }) => {
    setD((x) => {
      const next = kind === 'pickup' ? { ...x, pickup: address, pickupCoords: coords } : { ...x, dropoff: address, dropCoords: coords };
      const other = kind === 'pickup' ? next.dropCoords : next.pickupCoords;
      if (other) next.distanceKm = Math.max(1, Math.round(haversineKm(coords, other)));
      return next;
    });
    setPicking(null);
  };
  const p = plan(inventory);
  const vehicleId = d.vehicle || p.vehicle.id;
  const vehicle = VEHICLES.find((v) => v.id === vehicleId) || p.vehicle;
  const est = estimate({ ...d, vehicle: vehicleId }, services, settings);
  const active = services.filter((s) => s.active);
  const needsTransport = d.services.includes('transport');
  const needsWorkers = d.services.some((s) => ['labour', 'loading', 'unloading', 'packing', 'unpacking'].includes(s));
  // a pure labour or pure transport booking never touches individual items,
  // so don't force the customer through the QR inventory step for those
  const needsInventory = d.services.some((s) => ['loading', 'unloading', 'packing', 'unpacking'].includes(s));
  const nowHM = () => { const n = new Date(); return `${pad(n.getHours())}:${pad(n.getMinutes())}`; };

  useEffect(() => {
    getServices().then(setServices);
    getSettings().then(setSettings);
    if (draft) toast.info('Your saved draft was restored.');
  }, []); // eslint-disable-line

  const validate = () => {
    const x = {};
    if (step === 0 && d.pickup.trim().length < 8) x.pickup = 'Enter the full pickup address (at least 8 characters).';
    if (step === 1) {
      if (d.dropoff.trim().length < 8) x.dropoff = 'Enter the full destination address (at least 8 characters).';
      if (!(d.distanceKm >= 1 && d.distanceKm <= 1500)) x.distanceKm = 'Distance must be between 1 and 1500 km.';
    }
    if (step === 2 && !d.houseSize) x.houseSize = 'Select your house size.';
    if (step === 3 && d.services.length === 0) x.services = 'Select at least one service.';
    if (step === 4) {
      if (!d.date) x.date = 'Pick a moving date.';
      else if (d.date < isoDay(0)) x.date = 'The date cannot be in the past.';
      if (!d.time) x.time = 'Pick a start time.';
      else if (d.date === isoDay(0) && d.time <= nowHM()) x.time = 'Pick a time later than now.';
    }
    if (step === 5 && needsInventory && inventory.length === 0) x.inventory = 'Add at least one item so it can get a QR tag.';
    if (step === 7 && !agree) x.agree = 'Please confirm that you understand this is an estimate.';
    setE(x);
    return Object.keys(x).length === 0;
  };
  const next = () => { if (validate()) { setStep(step + 1); window.scrollTo(0, 0); } else toast.error('Please fix the highlighted field.'); };
  const save = () => { setDraft(d); toast.success('Draft saved. You can finish it later.'); };
  const confirm = async () => {
    if (!validate()) return;
    setSubmitting(true);
    try {
      const id = await createBooking({
        pickup: d.pickup, pickupFloor: FLOORS.indexOf(d.pickupFloor), dropoff: d.dropoff, dropFloor: FLOORS.indexOf(d.dropFloor),
        pickupCoords: d.pickupCoords, dropCoords: d.dropCoords,
        distanceKm: d.distanceKm, houseSize: d.houseSize, femaleOnly: d.femaleOnly,
        date: d.date, time: d.time, services: d.services, vehicle: needsTransport ? vehicleId : null,
        workersNeeded: needsWorkers ? (SIZE_WORKERS[d.houseSize] ?? 3) : 0, inventory,
      });
      setDraft(null); setInventory([]);
      toast.success(`Booking ${id} created. We will confirm it shortly.`);
      nav(`/booking/${id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not create booking.');
    } finally {
      setSubmitting(false);
    }
  };
  const toggle = (id) => set('services', d.services.includes(id) ? d.services.filter((s) => s !== id) : [...d.services, id]);

  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <div><h1 className="text-2xl font-extrabold">New booking</h1><p className="text-sm text-muted">Step {step + 1} of {STEPS.length}: {STEPS[step]}</p></div>
      <ol className="flex gap-1" aria-label="Progress">
        {STEPS.map((s, i) => <li key={s} aria-current={i === step ? 'step' : undefined} title={s} className={cx('h-2 flex-1 rounded-full transition-all duration-500', i <= step ? 'bg-brand' : 'bg-line')} />)}
      </ol>

      <Card className="anim-up grid gap-5" key={step}>
        {step === 0 && (<>
          <Field label="Pickup address" error={e.pickup} hint="House number, street, area, city"><Textarea value={d.pickup} onChange={(x) => { set('pickup', x.target.value); set('pickupCoords', null); }} placeholder="e.g. Block 13-D, Gulshan-e-Iqbal, Karachi" /></Field>
          <Button type="button" variant="outline" size="sm" icon={Map} onClick={() => setPicking('pickup')}>Pick on map</Button>
          {user.savedAddresses?.length > 0 && <div className="flex flex-wrap gap-2">{user.savedAddresses.map((a) => <Button key={a.id} size="sm" variant="outline" onClick={() => set('pickup', a.address)}>Use {a.label}</Button>)}</div>}
          <Field label="Floor"><CustomSelect value={d.pickupFloor} onChange={(v) => set('pickupFloor', v)} options={FLOORS} /></Field>
        </>)}
        {step === 1 && (<>
          <Field label="Destination address" error={e.dropoff}><Textarea value={d.dropoff} onChange={(x) => { set('dropoff', x.target.value); set('dropCoords', null); }} placeholder="e.g. Phase 6, DHA, Karachi" /></Field>
          <Button type="button" variant="outline" size="sm" icon={Map} onClick={() => setPicking('dropoff')}>Pick on map</Button>
          {d.pickupCoords && d.dropCoords && <p className="text-xs text-muted">Distance filled in from the map. Feel free to adjust it below.</p>}
          {user.savedAddresses?.length > 0 && <div className="flex flex-wrap gap-2">{user.savedAddresses.map((a) => <Button key={a.id} size="sm" variant="outline" onClick={() => set('dropoff', a.address)}>Use {a.label}</Button>)}</div>}
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Floor"><CustomSelect value={d.dropFloor} onChange={(v) => set('dropFloor', v)} options={FLOORS} /></Field>
            <Field label="Approximate distance (km)" error={e.distanceKm} hint="Used for the transport estimate"><Input type="number" min="1" max="1500" value={d.distanceKm} onChange={(x) => set('distanceKm', +x.target.value)} /></Field>
          </div>
        </>)}
        {step === 2 && (<div><div className="grid gap-3 sm:grid-cols-2">{SIZES.map((s) => (
          <button key={s} type="button" aria-pressed={d.houseSize === s} onClick={() => set('houseSize', s)} className={cx('flex min-h-[64px] items-center gap-3 rounded-2xl border-2 p-4 text-left font-bold transition', d.houseSize === s ? 'border-brand bg-mint' : 'border-line bg-surface hover:border-brand/40')}><HomeIcon className="text-brand" size={20} />{s}<span className="ml-auto text-xs font-semibold text-muted">~{SIZE_WORKERS[s]} crew</span></button>
        ))}</div>{e.houseSize && <p role="alert" className="mt-2 text-xs font-bold text-red-700 dark:text-red-400">{e.houseSize}</p>}</div>)}
        {step === 3 && (<div className="grid gap-4"><div className="grid gap-3 sm:grid-cols-2">{active.map((s) => { const I = SERVICE_ICON[s.id]; const on = d.services.includes(s.id); return (
          <button key={s.id} type="button" aria-pressed={on} onClick={() => toggle(s.id)} className={cx('flex min-h-[64px] items-center gap-3 rounded-2xl border-2 p-4 text-left transition', on ? 'border-brand bg-mint' : 'border-line bg-surface hover:border-brand/40')}>
            <span className={cx('grid h-9 w-9 place-items-center rounded-xl', on ? 'bg-brand text-white' : 'bg-mint text-brand')}>{on ? <Check size={18} /> : <I size={18} />}</span><span><b>{s.name}</b><br /><span className="text-xs text-muted">{s.desc}</span></span>
          </button>); })}</div>
          {e.services && <p role="alert" className="text-xs font-bold text-red-700 dark:text-red-400">{e.services}</p>}
          {needsWorkers && <label className="flex items-center gap-2 rounded-2xl bg-sand p-3 text-sm font-semibold"><input type="checkbox" className="h-4 w-4 accent-brand" checked={d.femaleOnly} onChange={(x) => set('femaleOnly', x.target.checked)} /> Request female crew members only</label>}
        </div>)}
        {step === 4 && (<div className="grid gap-4 sm:grid-cols-2">
          <Field label="Moving date" error={e.date}><DatePicker min={isoDay(0)} value={d.date} onChange={(v) => set('date', v)} placeholder="Pick a date" /></Field>
          <Field label="Start time" error={e.time}><CustomSelect icon={Clock} value={d.time} onChange={(v) => set('time', v)} placeholder="Select time" options={TIMES.filter((t) => d.date !== isoDay(0) || t > nowHM()).map((t) => ({ value: t, label: fmtTime(t) }))} /></Field>
        </div>)}
        {step === 5 && (<div className="grid gap-3">
          {!needsInventory && <p className="text-xs text-muted">Optional for this booking — add items only if you'd like QR tracking.</p>}
          <InventoryPlanner value={inventory} onChange={setInventory} showChecklist={false} />{e.inventory && <p role="alert" className="text-xs font-bold text-red-700 dark:text-red-400">{e.inventory}</p>}</div>)}
        {step === 6 && (<div className="grid gap-4">
          {needsTransport && <p className="flex flex-wrap items-center gap-2 rounded-2xl bg-mint p-3 text-sm font-semibold"><Truck size={18} className="text-brand" />{d.vehicle ? `Vehicle you chose: ${vehicle.name}` : `Suggested vehicle from your inventory: ${vehicle.name}`}{d.vehicle && d.vehicle !== p.vehicle.id && <>{' '}<span className="font-normal text-muted">Your inventory suggests {p.vehicle.name}.</span> <button type="button" className="font-bold text-brand underline" onClick={() => set('vehicle', null)}>Use suggested</button></>}</p>}
          <ul className="divide-y divide-line">{est.lines.map((l) => <li key={l.label} className="flex justify-between py-2.5 text-sm"><span>{l.label}</span><b>{pkr(l.amount)}</b></li>)}
            <li className="flex justify-between py-2.5 text-sm text-muted"><span>Platform fee ({settings.platformFeePct}%)</span><b>{pkr(est.fee)}</b></li>
            <li className="flex justify-between py-3 text-xl font-extrabold"><span>Estimated total</span><span className="text-brand">{pkr(est.total)}</span></li></ul>
          <p className="text-xs text-muted">Estimated rates. Our team confirms your booking before the move, and you pay the crew or driver directly once the job is done.</p>
        </div>)}
        {step === 7 && (<div className="grid gap-3 text-sm">
          {[['From', `${d.pickup} (${d.pickupFloor} floor)`], ['To', `${d.dropoff} (${d.dropFloor} floor)`], ['Distance', `${d.distanceKm} km`], ['House size', d.houseSize], ['Services', d.services.map((s) => services.find((x) => x.id === s)?.name).join(', ')], ...(needsWorkers ? [['Crew', d.femaleOnly ? 'Female crew members only' : 'Any verified crew member']] : []), ['When', `${fmtDate(d.date)} at ${fmtTime(d.time)}`], ['Inventory', `${p.count} items, about ${p.boxes} boxes`], ...(needsTransport ? [['Vehicle', vehicle.name]] : []), ['Estimated total', pkr(est.total)]].map(([k, v]) => <div key={k} className="grid gap-1 border-b border-line pb-2 sm:grid-cols-3"><span className="font-bold text-muted">{k}</span><span className="sm:col-span-2">{v}</span></div>)}
          <label className="mt-2 flex items-start gap-2 font-semibold"><input type="checkbox" className="mt-1 h-4 w-4 accent-brand" checked={agree} onChange={(x) => setAgree(x.target.checked)} /> I understand this price is an estimate based on the details I entered.</label>
          {e.agree && <p role="alert" className="text-xs font-bold text-red-700 dark:text-red-400">{e.agree}</p>}
        </div>)}
      </Card>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button variant="ghost" icon={ChevronLeft} disabled={step === 0} onClick={() => setStep(step - 1)}>Back</Button>
        <div className="flex gap-2">
          <Button variant="outline" icon={Save} onClick={save}>Save draft</Button>
          {step < STEPS.length - 1 ? <Button onClick={next}>Next <ChevronRight size={18} /></Button> : <Button variant="gold" onClick={confirm} disabled={submitting}>{submitting ? 'Creating...' : 'Confirm booking'}</Button>}
        </div>
      </div>

      {picking && (
        <LocationPicker
          title={picking === 'pickup' ? 'Pickup location' : 'Destination'}
          initial={picking === 'pickup' ? (d.pickupCoords && { address: d.pickup, coords: d.pickupCoords }) : (d.dropCoords && { address: d.dropoff, coords: d.dropCoords })}
          onConfirm={(loc) => setLocation(picking, loc)}
          onClose={() => setPicking(null)}
        />
      )}
    </div>
  );
}