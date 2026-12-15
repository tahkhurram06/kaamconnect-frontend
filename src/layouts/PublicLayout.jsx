import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Facebook, Instagram, Twitter, Mail, MessageCircle, Phone, MapPin, Sun, Moon } from 'lucide-react';
import { useApp, ROLE_HOME } from '../context/AppContext.jsx';
import { useUI } from '../context/UIContext.jsx';
import { Logo, cx } from '../components/ui.jsx';
import { SITE } from '../data/site.js';

const LINKS = [['/services', 'Services'], ['/how-it-works', 'How It Works'], ['/pricing', 'Pricing'], ['/inventory-planner', 'Inventory Planner'], ['/about', 'About'], ['/contact', 'Contact']];

export default function PublicLayout() {
  const { user } = useApp();
  const { theme, toggleTheme } = useUI();
  const [open, setOpen] = useState(false);
  const [book, setBook] = useState(false);
  const bookRef = useRef(null);
  const loc = useLocation();
  useEffect(() => { setOpen(false); setBook(false); window.scrollTo(0, 0); }, [loc.pathname]);
  useEffect(() => {
    if (!book) return;
    const onClick = (e) => { if (!bookRef.current?.contains(e.target)) setBook(false); };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [book]);
  const lk = ({ isActive }) => cx('rounded-xl px-3 py-2 text-sm font-bold transition hover:bg-mint', isActive ? 'text-brand' : 'text-ink');
  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-40 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <Link to="/" aria-label="KaamConnect home"><Logo /></Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Main">
            <div className="relative" ref={bookRef}>
              <button onClick={() => setBook(!book)} aria-expanded={book} className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-bold hover:bg-mint">Book <ChevronDown size={14} /></button>
              {book && (
                <div className="anim-pop absolute left-0 top-11 w-48 rounded-2xl bg-surface p-2 shadow-xl">
                  <Link className="block rounded-xl px-3 py-2 text-sm font-bold hover:bg-mint" to="/customer/book">Full house shifting</Link>
                  <Link className="block rounded-xl px-3 py-2 text-sm font-bold hover:bg-mint" to="/labour-booking">Labour booking</Link>
                  <Link className="block rounded-xl px-3 py-2 text-sm font-bold hover:bg-mint" to="/transport-booking">Transport booking</Link>
                </div>
              )}
            </div>
            {LINKS.map(([to, t]) => <NavLink key={to} to={to} className={lk}>{t}</NavLink>)}
          </nav>
          <div className="hidden items-center gap-2 lg:flex">
            <button onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} className="grid h-11 w-11 place-items-center rounded-xl hover:bg-mint">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
            {user ? <Link to={ROLE_HOME[user.role]} className="btn btn-primary">Dashboard</Link> : (<><Link to="/login" className="btn btn-ghost">Log in</Link><Link to="/signup" className="btn btn-primary">Sign up</Link></>)}
          </div>
          <div className="flex items-center gap-1 lg:hidden">
            <button onClick={toggleTheme} aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'} className="grid h-11 w-11 place-items-center rounded-xl hover:bg-mint">{theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}</button>
            <button className="grid h-11 w-11 place-items-center rounded-xl hover:bg-mint" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
          </div>
        </div>
        {open && (
          <div className="anim-pop border-t border-line bg-paper px-4 pb-4 lg:hidden">
            <nav className="grid gap-1 py-2" aria-label="Mobile">
              {[['/customer/book', 'Book a Move'], ['/labour-booking', 'Labour Booking'], ['/transport-booking', 'Transport Booking'], ...LINKS].map(([to, t]) => <NavLink key={to} to={to} className={lk}>{t}</NavLink>)}
            </nav>
            <div className="mt-2 flex gap-2">
              {user ? <Link to={ROLE_HOME[user.role]} className="btn btn-primary flex-1">Dashboard</Link> : (<><Link to="/login" className="btn btn-outline flex-1">Log in</Link><Link to="/signup" className="btn btn-primary flex-1">Sign up</Link></>)}
            </div>
          </div>
        )}
      </header>
      <main className="flex-1"><Outlet /></main>
      <footer className="bg-deep text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
          <div className="md:col-span-1">
            <Logo light />
            <p className="mt-3 text-sm text-white/70">Your Complete House Shifting Partner.</p>
            <p className="mt-1 text-sm text-gold">Rozgar bhi, Aasaan Shifting bhi, Bharosa bhi.</p>
            {(SITE.social.facebook || SITE.social.instagram || SITE.social.twitter) && (
              <div className="mt-4 flex gap-2">
                {[[Facebook, SITE.social.facebook, 'Facebook'], [Instagram, SITE.social.instagram, 'Instagram'], [Twitter, SITE.social.twitter, 'Twitter']]
                  .filter(([, url]) => url)
                  .map(([I, url, label], i) => (
                    <a key={i} href={url} target="_blank" rel="noreferrer" aria-label={label} className="grid h-9 w-9 place-items-center rounded-full bg-white/10 hover:bg-gold hover:text-ink"><I size={16} /></a>
                  ))}
              </div>
            )}
          </div>
          <div><p className="mb-3 font-extrabold">Company</p><ul className="grid gap-2 text-sm text-white/70">{[['/about', 'About Us'], ['/how-it-works', 'How It Works'], ['/pricing', 'Pricing'], ['/contact', 'Contact Us'], [user ? '/help' : '/contact', 'Help & Support'], ['/terms', 'Terms of Service'], ['/privacy', 'Privacy Policy']].map(([t, l]) => <li key={l}><Link className="hover:text-gold" to={t}>{l}</Link></li>)}</ul></div>
          <div><p className="mb-3 font-extrabold">Services</p><ul className="grid gap-2 text-sm text-white/70">{[['/services', 'All Services'], ['/labour-booking', 'Labour Booking'], ['/transport-booking', 'Transport Booking'], ['/inventory-planner', 'Inventory Planner']].map(([t, l]) => <li key={t}><Link className="hover:text-gold" to={t}>{l}</Link></li>)}</ul></div>
          <div><p className="mb-3 font-extrabold">Contact</p><ul className="grid gap-2 text-sm text-white/70">{SITE.address && <li className="flex gap-2"><MapPin size={16} /> {SITE.address}</li>}{SITE.phone && <li className="flex gap-2"><Phone size={16} className="shrink-0" /> <a className="hover:text-gold" href={`tel:${SITE.phone.replace(/-/g, '')}`}>{SITE.phone}</a></li>}{SITE.email && <li className="flex gap-2"><Mail size={16} className="shrink-0" /> <a className="break-all hover:text-gold" href={`mailto:${SITE.email}`}>{SITE.email}</a></li>}{SITE.whatsapp && <li className="flex gap-2"><MessageCircle size={16} className="shrink-0" /> <a className="hover:text-gold" href={`https://wa.me/${SITE.whatsapp}`} target="_blank" rel="noreferrer">WhatsApp us</a></li>}</ul></div>
        </div>
        <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-white/60">© {new Date().getFullYear()} KaamConnect. All rights reserved. Beta version.</div>
      </footer>
    </div>
  );
}
