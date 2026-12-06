import { useEffect, useState } from "react";
import {
  NavLink,
  Outlet,
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import {
  LayoutDashboard,
  Plus,
  ClipboardList,
  QrCode,
  Bell,
  User,
  HelpCircle,
  LogOut,
  Menu,
  X,
  BadgeCheck,
  Users,
  Hammer,
  Truck,
  MessageSquare,
  AlertTriangle,
  Tag,
  Megaphone,
  Sun,
  Moon,
} from "lucide-react";
import { useApp, ROLE_HOME } from "../context/AppContext.jsx";
import { useUI } from "../context/UIContext.jsx";
import { Logo, cx } from "../components/ui.jsx";
import { ROLE_LABEL, ROLE_PLURAL, initials } from "../utils/format.js";

const COMMON = [
  ["/notifications", "Notifications", Bell],
  ["/profile", "Profile", User],
  ["/help", "Help & Support", HelpCircle],
];
const NAV = {
  customer: [
    ["/customer", "Dashboard", LayoutDashboard],
    ["/customer/book", "New Booking", Plus],
    ["/customer/bookings", "My Bookings", ClipboardList],
    ["/customer/qr", "QR Inventory", QrCode],
    ...COMMON,
  ],
  worker: [["/worker", "Dashboard", LayoutDashboard], ...COMMON],
  driver: [["/driver", "Dashboard", LayoutDashboard], ...COMMON],
  admin: [
    ["/admin/overview", "Overview", LayoutDashboard],
    ["/admin/verification", "Verification", BadgeCheck],
    ["/admin/customers", "Customers", Users],
    ["/admin/workers", "Crew Members", Hammer],
    ["/admin/drivers", "Drivers", Truck],
    ["/admin/bookings", "Bookings", ClipboardList],
    ["/admin/complaints", "Complaints", MessageSquare],
    ["/admin/damage", "Damage Reports", AlertTriangle],
    ["/admin/services", "Services & Pricing", Tag],
    ["/admin/notify", "Send Notice", Megaphone],
    ...COMMON,
  ],
};

export default function DashboardLayout() {
  const { user, logout, getMyNotifications } = useApp();
  const { theme, toggleTheme } = useUI();
  const nav = useNavigate();
  const loc = useLocation();
  const [open, setOpen] = useState(false);
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    setOpen(false);
    window.scrollTo(0, 0);
  }, [loc.pathname]);
  useEffect(() => {
    getMyNotifications().then((list) =>
      setUnread(list.filter((n) => !n.read).length),
    );
  }, [loc.pathname]);
  const links = (
    <nav aria-label="Dashboard" className="grid gap-1">
      {NAV[user.role].map(([to, label, I]) => (
        <NavLink
          key={to}
          to={to}
          end={to === ROLE_HOME[user.role] || to === "/customer"}
          className={({ isActive }) =>
            cx(
              "flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-bold transition",
              isActive ? "bg-gold text-ink" : "text-white/85 hover:bg-white/10",
            )
          }
        >
          <I size={18} aria-hidden="true" /> {label}
        </NavLink>
      ))}
    </nav>
  );
  const bye = () => {
    logout();
    nav("/");
  };
  return (
    <div className="min-h-screen lg:flex">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-6 overflow-y-auto bg-deep p-4 lg:flex">
        <Link to="/" className="px-2 pt-2" aria-label="Home">
          <Logo light />
        </Link>
        {links}
        <button
          onClick={bye}
          className="mt-auto flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-bold text-white/85 hover:bg-white/10"
        >
          <LogOut size={18} /> Log out
        </button>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-paper/90 px-4 backdrop-blur sm:px-6">
          <button
            className="grid h-11 w-11 place-items-center rounded-xl hover:bg-mint lg:hidden"
            aria-label="Open menu"
            onClick={() => setOpen(true)}
          >
            <Menu />
          </button>
          <span className="lg:hidden">
            <Logo />
          </span>
          <p className="hidden text-sm text-muted lg:block">
            Beta version · your account is saved on our server
          </p>
          <div className="flex items-center gap-2">
            <button
              onClick={toggleTheme}
              aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
              className="grid h-11 w-11 place-items-center rounded-xl hover:bg-mint"
            >
              {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
            </button>
            <Link
              to="/notifications"
              className="relative grid h-11 w-11 place-items-center rounded-xl hover:bg-mint"
              aria-label={`Notifications, ${unread} unread`}
            >
              <Bell size={20} />
              {unread > 0 && (
                <span className="anim-pulse absolute right-2 top-2 grid h-4 min-w-4 place-items-center rounded-full bg-gold px-1 text-[10px] font-extrabold">
                  {unread}
                </span>
              )}
            </Link>
            <Link
              to="/profile"
              className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-2 hover:bg-mint"
            >
              <span className="grid h-9 w-9 place-items-center rounded-full bg-brand text-xs font-extrabold text-white">
                {initials(user.name)}
              </span>
              <span className="hidden text-left text-sm leading-tight sm:block">
                <b>{user.name}</b>
                <br />
                <span className="text-xs text-muted">
                  {ROLE_LABEL[user.role]}
                </span>
              </span>
            </Link>
          </div>
        </header>
        <main className="mx-auto max-w-7xl p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      {open && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <div
            className="absolute inset-0 bg-deep/50"
            onClick={() => setOpen(false)}
          />
          <div className="anim-pop absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col gap-4 overflow-y-auto bg-deep p-4">
            <div className="flex items-center justify-between">
              <Logo light />
              <button
                onClick={() => setOpen(false)}
                aria-label="Close menu"
                className="grid h-10 w-10 place-items-center rounded-xl text-white hover:bg-white/10"
              >
                <X />
              </button>
            </div>
            {links}
            <button
              onClick={bye}
              className="mt-auto flex min-h-[44px] items-center gap-3 rounded-xl px-3 text-sm font-bold text-white/85 hover:bg-white/10"
            >
              <LogOut size={18} /> Log out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
