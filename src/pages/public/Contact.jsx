import { useState } from 'react';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useApp } from '../../context/AppContext.jsx';
import { useUI } from '../../context/UIContext.jsx';
import { Button, Card, Field, Head, Input, Textarea } from '../../components/ui.jsx';
import { SITE } from '../../data/site.js';
import { validators } from '../../utils/format.js';

export default function Contact() {
  const { addMessage } = useApp();
  const { toast } = useUI();
  const [f, setF] = useState({ name: '', email: '', message: '' });
  const [e, setE] = useState({});
  const [busy, setBusy] = useState(false);
  const submit = async (ev) => {
    ev.preventDefault();
    const x = {};
    if (f.name.trim().length < 2) x.name = 'Enter your name.';
    if (!validators.email(f.email)) x.email = 'Enter a valid email.';
    if (f.message.trim().length < 10) x.message = 'Write at least 10 characters.';
    setE(x);
    if (Object.keys(x).length) return;
    setBusy(true);
    try {
      await addMessage(f);
      setF({ name: '', email: '', message: '' });
      toast.success('Message sent. We will reply soon.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Could not send your message.');
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
      <Head eyebrow="Contact us" title="We are happy to help" sub="Questions about a move, partnership or becoming a crew member or driver? Write to us." />
      <div className="grid gap-6 md:grid-cols-5">
        <Card className="md:col-span-3">
          <form onSubmit={submit} className="grid gap-4" noValidate>
            <Field label="Your name" error={e.name}><Input value={f.name} onChange={(x) => setF({ ...f, name: x.target.value })} /></Field>
            <Field label="Email" error={e.email}><Input type="email" value={f.email} onChange={(x) => setF({ ...f, email: x.target.value })} /></Field>
            <Field label="Message" error={e.message}><Textarea value={f.message} onChange={(x) => setF({ ...f, message: x.target.value })} /></Field>
            <Button type="submit" disabled={busy}>{busy ? 'Sending...' : 'Send message'}</Button>
          </form>
        </Card>
        <Card className="grid content-start gap-4 text-sm md:col-span-2">
          {SITE.address && <p className="flex gap-3"><MapPin className="shrink-0 text-brand" /> {SITE.address}</p>}
          {SITE.phone && <p className="flex gap-3"><Phone className="shrink-0 text-brand" /> <a className="font-semibold hover:text-brand" href={`tel:${SITE.phone.replace(/-/g, '')}`}>{SITE.phone}</a></p>}
          {SITE.email && <p className="flex gap-3"><Mail className="shrink-0 text-brand" /> <a className="break-all font-semibold hover:text-brand" href={`mailto:${SITE.email}`}>{SITE.email}</a></p>}
          {SITE.whatsapp && (
            <a href={`https://wa.me/${SITE.whatsapp}?text=${encodeURIComponent('Hi KaamConnect, I need help with ')}`} target="_blank" rel="noreferrer" className="inline-flex w-fit items-center gap-2 rounded-xl bg-brand px-4 py-2.5 font-bold text-white hover:opacity-90">
              <MessageCircle size={18} /> WhatsApp us
            </a>
          )}
          <p className="text-xs text-muted">Send us a message using the form and our team will get back to you.</p>
        </Card>
      </div>
    </div>
  );
}
