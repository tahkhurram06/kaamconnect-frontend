import { useState } from 'react';
import { ShieldCheck, Clock, XCircle, Info } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { useUI } from '../context/UIContext.jsx';
import { Button, Card, Field, ImageInput, Input, StatusBadge } from './ui.jsx';
import { CustomSelect } from './Pickers.jsx';
import { validators } from '../utils/format.js';

const NOTE = 'Frontend-only workflow. Our team reviews your documents manually. They are not checked automatically against any government database.';

export default function VerificationForm({ role }) {
  const { user, submitVerification } = useApp();
  const { toast } = useUI();
  const v = user?.verification || {
    status: 'Not_Submitted',
    note: null,
  };

  const prev = v;

  const verificationStatus = (v.status || 'Not_Submitted')
    .replace(/_/g, ' ');

  const [f, setF] = useState({
    fullName: prev.fullName || user?.name || '',
    cnic: prev.cnic || '',
    phone: prev.phone || user?.phone || '',
    address: prev.address || user?.address || '',
    licence: prev.licence || '',
    vehicleReg: prev.vehicleReg || user?.vehicleReg || '',
    vehicleType: prev.vehicleType || user?.vehicleType || 'Suzuki Pickup',
    selfie: prev.selfie || null,
    cnicFront: prev.cnicFront || null,
    cnicBack: prev.cnicBack || null,
    vehiclePhotos: Array.isArray(prev.vehiclePhotos)
      ? prev.vehiclePhotos[0] || null
      : prev.vehiclePhotos || null,
  });

  const [e, setE] = useState({});
  const [busy, setBusy] = useState(false);

  const set = (k) => (ev) =>
    setF((old) => ({ ...old, [k]: ev.target.value }));

  const locked =
    verificationStatus === 'Pending Review' ||
    verificationStatus === 'Verified';

  const submit = async (ev) => {
    ev.preventDefault();
    const x = {};
    if (f.fullName.trim().length < 3) x.fullName = 'Enter your full name.';
    if (!validators.cnic(f.cnic)) x.cnic = 'CNIC must be 13 digits, e.g. 42101-1234567-1.';
    if (!validators.phone(f.phone)) x.phone = 'Use a Pakistani mobile number, e.g. 0300-1234567.';
    if (role === 'worker') {
      if (f.address.trim().length < 6) x.address = 'Enter your home address.';
      if (!f.selfie) x.selfie = 'Upload a selfie.';
    } else {
      if (f.licence.trim().length < 5) x.licence = 'Enter your driving licence number.';
      if (f.vehicleReg.trim().length < 4) x.vehicleReg = 'Enter the vehicle registration number.';
      if (!f.vehiclePhotos) x.vehiclePhotos = 'Upload a vehicle photo.';
    }
    if (!f.cnicFront) x.cnicFront = 'Upload the CNIC front side.';
    if (!f.cnicBack) x.cnicBack = 'Upload the CNIC back side.';
    setE(x);
    if (Object.keys(x).length) {
      return toast.error('Please fix the highlighted fields.');
    }

    setBusy(true);
    try {
      await submitVerification(user.id, f);
      toast.success('Submitted. Our team will review your documents.');
    } catch (error) {
      toast.error(
        error.response?.data?.message || 'Verification submission failed.'
      );
    } finally {
      setBusy(false);
    }
  };

  const banner = {
    'Not Submitted': [
      Info,
      'bg-stone-100 text-stone-800 dark:bg-stone-700 dark:text-stone-200',
      'Submit your details to start receiving jobs.',
    ],
    'Pending Review': [
      Clock,
      'bg-sand text-amber-950 dark:text-amber-100',
      'Your documents are with our team. This usually takes a short while.',
    ],
    Verified: [
      ShieldCheck,
      'bg-emerald-50 text-emerald-900 dark:bg-emerald-900/30 dark:text-emerald-200',
      'You are verified. You can accept jobs.',
    ],
    Rejected: [
      XCircle,
      'bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-300',
      `Rejected${v.note ? ': ' + v.note : '.'} Please fix the issue and submit again.`,
    ],
  }[verificationStatus];

  const B = banner[0];

  return (
    <div className="grid gap-4">
      <div className={`flex items-start gap-3 rounded-2xl p-4 ${banner[1]}`}><B size={20} className="mt-0.5 shrink-0" aria-hidden="true" /><div><p className="font-extrabold">Status: <StatusBadge status={verificationStatus} /></p><p className="text-sm">{banner[2]}</p></div></div>
      <p className="text-xs text-muted">{NOTE}</p>
      <Card>
        <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2" noValidate>
          <Field label="Full name" error={e.fullName}><Input disabled={locked} value={f.fullName} onChange={set('fullName')} /></Field>
          <Field label="CNIC number" error={e.cnic}><Input disabled={locked} value={f.cnic} onChange={set('cnic')} placeholder="42101-1234567-1" inputMode="numeric" /></Field>
          <Field label="Phone number" error={e.phone}><Input disabled={locked} value={f.phone} onChange={set('phone')} placeholder="0300-1234567" /></Field>
          {role === 'worker' ? (
            <Field label="Home address" error={e.address}><Input disabled={locked} value={f.address} onChange={set('address')} /></Field>
          ) : (
            <>
              <Field label="Driving licence number" error={e.licence}><Input disabled={locked} value={f.licence} onChange={set('licence')} /></Field>
              <Field label="Vehicle registration" error={e.vehicleReg}><Input disabled={locked} value={f.vehicleReg} onChange={set('vehicleReg')} placeholder="KHI-1234" /></Field>
              <Field label="Vehicle type"><CustomSelect disabled={locked} value={f.vehicleType} onChange={(v) => setF((old) => ({ ...old, vehicleType: v }))} options={['Suzuki Pickup', 'Mazda', 'Shehzore', 'Truck']} /></Field>
            </>
          )}
          {role === 'worker' && <div><ImageInput label="Selfie" value={f.selfie} onChange={(x) => !locked && setF({ ...f, selfie: x })} onError={toast.error} />{e.selfie && <p role="alert" className="mt-1 text-xs font-bold text-red-700 dark:text-red-400">{e.selfie}</p>}</div>}
          <div><ImageInput label="CNIC front" value={f.cnicFront} onChange={(x) => !locked && setF({ ...f, cnicFront: x })} onError={toast.error} />{e.cnicFront && <p role="alert" className="mt-1 text-xs font-bold text-red-700 dark:text-red-400">{e.cnicFront}</p>}</div>
          <div><ImageInput label="CNIC back" value={f.cnicBack} onChange={(x) => !locked && setF({ ...f, cnicBack: x })} onError={toast.error} />{e.cnicBack && <p role="alert" className="mt-1 text-xs font-bold text-red-700 dark:text-red-400">{e.cnicBack}</p>}</div>
          {role === 'driver' && <div><ImageInput label="Vehicle photo" value={f.vehiclePhotos} onChange={(x) => !locked && setF({ ...f, vehiclePhotos: x })} onError={toast.error} />{e.vehiclePhotos && <p role="alert" className="mt-1 text-xs font-bold text-red-700 dark:text-red-400">{e.vehiclePhotos}</p>}</div>}
          <div className="sm:col-span-2"><Button type="submit" disabled={locked || busy}>{busy ? 'Submitting...' : verificationStatus === 'Rejected' ? 'Resubmit for review' : 'Submit for review'}</Button></div>
        </form>
      </Card>
    </div>
  );
}