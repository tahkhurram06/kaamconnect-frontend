import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight,
  ShieldCheck,
  QrCode,
  Sparkles,
  Users,
  MapPin,
  ClipboardList,
  Lock,
  Wallet,
  Smartphone,
  ChevronDown,
  Star,
  Truck,
  BadgeCheck,
  Eye,
} from "lucide-react";
import { useApp } from "../../context/AppContext.jsx";
import { Head, SERVICE_ICON, cx } from "../../components/ui.jsx";

function HeroArt() {
  return (
    <svg
      viewBox="0 0 520 380"
      className="w-full"
      role="img"
      aria-label="Illustration of a house, boxes and a moving truck"
    >
      <ellipse
        cx="260"
        cy="340"
        rx="240"
        ry="14"
        fill="#0B3F34"
        opacity=".12"
      />
      <g className="anim-float">
        <rect x="120" y="120" width="190" height="150" rx="10" fill="#fff" />
        <path d="M105 130 L215 55 L325 130Z" fill="#0B5D4B" />
        <rect x="195" y="190" width="42" height="80" rx="6" fill="#F2A33A" />
        <rect x="140" y="150" width="38" height="38" rx="6" fill="#E4F0EC" />
        <rect x="252" y="150" width="38" height="38" rx="6" fill="#E4F0EC" />
      </g>
      <g
        transform="translate(330 150)"
        className="anim-float"
        style={{ animationDelay: ".6s" }}
      >
        <rect width="120" height="86" rx="14" fill="#fff" />
        <rect x="14" y="14" width="58" height="58" rx="8" fill="#0B3F34" />
        <rect x="22" y="22" width="12" height="12" fill="#F2A33A" />
        <rect x="52" y="22" width="12" height="12" fill="#fff" />
        <rect x="22" y="52" width="12" height="12" fill="#fff" />
        <rect x="40" y="40" width="12" height="12" fill="#F2A33A" />
        <rect x="82" y="22" width="24" height="8" rx="4" fill="#E4F0EC" />
        <rect x="82" y="38" width="18" height="8" rx="4" fill="#E4F0EC" />
      </g>
      <g className="anim-drive" style={{ "--drive": "120px" }}>
        <rect x="40" y="262" width="150" height="62" rx="8" fill="#F2A33A" />
        <path d="M190 282h44l30 30v12H190z" fill="#0B3F34" />
        <rect x="205" y="290" width="26" height="18" rx="3" fill="#E4F0EC" />
        <circle cx="90" cy="328" r="16" fill="#14201C" />
        <circle cx="90" cy="328" r="6" fill="#fff" />
        <circle cx="230" cy="328" r="16" fill="#14201C" />
        <circle cx="230" cy="328" r="6" fill="#fff" />
        <rect
          x="56"
          y="276"
          width="34"
          height="34"
          rx="5"
          fill="#fff"
          opacity=".9"
        />
        <rect
          x="98"
          y="284"
          width="32"
          height="26"
          rx="5"
          fill="#fff"
          opacity=".9"
        />
      </g>
    </svg>
  );
}

const STEPS = [
  [
    MapPin,
    "Tell us about your move",
    "Addresses, house size, services and date in a guided booking.",
  ],
  [
    ClipboardList,
    "Plan your inventory",
    "List items and get box and vehicle estimates instantly.",
  ],
  [
    Users,
    "Get your team",
    "Verified crew members and a driver are assigned to your move.",
  ],
  [
    QrCode,
    "Track every item",
    "Scan QR tags from packing to delivery and report damage.",
  ],
];
const WHY = [
  [
    Lock,
    "Clear pricing up front",
    "See the full estimate before you confirm, and pay the crew only once the job is done.",
  ],
  [
    QrCode,
    "Item-by-item tracking",
    "Every item gets its own QR tag and status history.",
  ],
  [
    ShieldCheck,
    "Verified partners",
    "Crew members and drivers submit documents for our team to review.",
  ],
  [
    Users,
    "Female crew option",
    "Request female crew members for your move when you prefer.",
  ],
  [
    Wallet,
    "Fair work for partners",
    "Clear pay estimates and a transparent job history.",
  ],
  [
    Smartphone,
    "Easy on any phone",
    "Simple, mobile-friendly screens with plain, easy wording.",
  ],
];
const FAQ = [
  [
    "Is KaamConnect live in my city?",
    "We are launching in Karachi first. Other major cities are part of our roadmap.",
  ],
  [
    "How is the price calculated?",
    "It uses house size, services, distance and vehicle, with our current rates. Our team confirms your booking before your move, and you pay the crew or driver directly once the job is done.",
  ],
  [
    "Are crew members verified?",
    "Partners submit a CNIC and photos, and our team reviews every application manually. Documents are not checked automatically against a government database.",
  ],
  [
    "Can I request female crew members?",
    "Yes. Tick the option while booking. Only female crew members will see that job.",
  ],
  [
    "What if an item is damaged?",
    "Report it from the item card with before and after photos. Our team reviews every report.",
  ],
];

export default function Home() {
  const { user, getServices } = useApp();
  const [open, setOpen] = useState(0);
  const [services, setServices] = useState([]);

  useEffect(() => {
    getServices().then(setServices);
  }, []);

  const stats = [
    [services.filter((x) => x.active).length, "Services in one booking"],
    ["1 QR", "tag for every item"],
    ["100%", "Verified partners only"],
    ["Karachi", "Our launch city"],
  ];

  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-2 lg:py-20">
        <div className="anim-up">
          <span className="inline-flex items-center gap-2 rounded-full bg-sand px-3 py-1 text-xs font-extrabold text-amber-950 dark:text-amber-100">
            <Sparkles size={14} /> Your Complete House Shifting Partner
          </span>
          <h1 className="mt-4 text-4xl font-extrabold leading-[1.1] tracking-tight text-deep sm:text-5xl lg:text-6xl">
            Moving Homes Made{" "}
            <span className="text-brand">Simple, Safe &amp; Smart.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            KaamConnect brings verified labour, transport and QR item tracking
            into one booking, so your whole house is accounted for from pickup
            to delivery.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/customer/book"
              className="btn btn-gold min-h-[52px] px-6 text-base"
            >
              Book a Move <ArrowRight size={18} />
            </Link>
            <Link
              to="/services"
              className="btn btn-outline min-h-[52px] px-6 text-base"
            >
              Explore Services
            </Link>
          </div>
          <p className="mt-4 text-sm text-muted">
            Rozgar bhi, Aasaan Shifting bhi, Bharosa bhi.
          </p>
        </div>
        <div
          className="anim-up rounded-[2rem] bg-mint p-4 sm:p-8"
          style={{ animationDelay: ".15s" }}
        >
          <HeroArt />
        </div>
      </section>

      <section className="bg-deep py-10 text-white" aria-label="Statistics">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 text-center sm:px-6 md:grid-cols-4">
          {stats.map(([n, l]) => (
            <div key={l}>
              <p className="text-4xl font-extrabold text-gold">{n}</p>
              <p className="mt-1 text-sm text-white/75">{l}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Head
          eyebrow="How it works"
          title="Four steps from booking to delivery"
          center
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {STEPS.map(([I, t, d], i) => (
            <div
              key={t}
              className="card anim-up relative"
              style={{ animationDelay: `${i * 0.08}s` }}
            >
              <span className="absolute right-4 top-3 text-5xl font-extrabold text-mint">
                {i + 1}
              </span>
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand text-white">
                <I size={22} />
              </span>
              <h3 className="mt-4 font-extrabold">{t}</h3>
              <p className="mt-1 text-sm text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <Head
            eyebrow="Services"
            title="Everything for your move, in one place"
          />
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {services
              .filter((s) => s.active)
              .map((s) => {
                const I = SERVICE_ICON[s.id];
                return (
                  <Link
                    to="/services"
                    key={s.id}
                    className="card group flex gap-4 transition hover:-translate-y-1 hover:shadow-xl"
                  >
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-mint text-brand group-hover:bg-brand group-hover:text-white">
                      <I size={22} />
                    </span>
                    <div>
                      <h3 className="font-extrabold">{s.name}</h3>
                      <p className="mt-1 text-sm text-muted">{s.desc}</p>
                    </div>
                  </Link>
                );
              })}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <Head
          eyebrow="Why KaamConnect"
          title="Built to remove the stress from shifting"
          center
        />
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {WHY.map(([I, t, d]) => (
            <div key={t} className="card">
              <I size={24} className="text-brand" />
              <h3 className="mt-3 font-extrabold">{t}</h3>
              <p className="mt-1 text-sm text-muted">{d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-sand py-16">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
          <div>
            <Head
              eyebrow="Crew verification"
              title="People you can trust in your home"
            />
            <ul className="grid gap-3">
              {[
                "Every crew member and driver submits a CNIC and photos",
                "Our team approves or rejects each application",
                "Only verified partners can accept jobs",
                "Ratings and reviews after every completed move",
              ].map((t) => (
                <li key={t} className="flex gap-3 font-semibold">
                  <BadgeCheck className="shrink-0 text-brand" /> {t}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs text-muted">
              Our team reviews every application manually before a partner can
              accept jobs.
            </p>
          </div>
          <div className="card flex items-center gap-5">
            <QRCodeSVG
              value="KAAMCONNECT:KC-0000-01"
              size={110}
              fgColor="#0B3F34"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wide text-muted">
                Example tag
              </p>
              <p className="font-mono text-sm font-bold text-brand">
                KC-0000-01
              </p>
              <p className="font-extrabold">Sample item</p>
              <p className="text-sm text-muted">
                Packed, loaded and delivered. One scan shows the whole history.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto grid max-w-7xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-2">
        <div className="card order-2 lg:order-1">
          <p className="mb-3 flex items-center gap-2 font-extrabold">
            <QrCode className="text-brand" /> QR item tracking
          </p>
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-bold">
            {["Packed", "Loaded", "Delivered"].map((s) => (
              <span key={s} className="rounded-xl bg-brand py-2 text-white">
                {s}
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">
            Each item gets its own tag. Packers, drivers and you confirm each
            step, so a missing or damaged item is caught early.
          </p>
          <Link to={user ? "/customer/qr" : "/signup"} className="btn btn-outline mt-4">
            See QR inventory <Eye size={16} />
          </Link>
        </div>
        <div className="order-1 lg:order-2">
          <Head
            eyebrow="Inventory planner"
            title="Know what you are moving before you move"
            sub="List your items and get an estimate of boxes, fragile items and the right vehicle. It is a rule-based planning assistant, not a real AI."
          />
          <Link to="/inventory-planner" className="btn btn-primary">
            <Sparkles size={18} /> Try the planner
          </Link>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <Head eyebrow="FAQ" title="Questions, answered" center />
        <div className="grid gap-3">
          {FAQ.map(([q, a], i) => (
            <div key={q} className="card p-0">
              <button
                className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left font-bold"
                aria-expanded={open === i}
                onClick={() => setOpen(open === i ? -1 : i)}
              >
                {q}
                <ChevronDown
                  size={18}
                  className={cx(
                    "shrink-0 transition",
                    open === i && "rotate-180",
                  )}
                />
              </button>
              {open === i && (
                <p className="anim-pop px-5 pb-4 text-sm text-muted">{a}</p>
              )}
            </div>
          ))}
        </div>
        <div className="mt-10 rounded-3xl bg-deep p-8 text-center text-white">
          <h2 className="text-2xl font-extrabold">Ready to move?</h2>
          <p className="mt-1 text-white/70">
            Book in minutes and track every item.
          </p>
          <Link
            to={user ? "/customer/book" : "/signup"}
            className="btn btn-gold mt-4"
          >
            {user ? "Start a booking" : "Create free account"}{" "}
            <Truck size={18} />
          </Link>
        </div>
      </section>
    </>
  );
}
