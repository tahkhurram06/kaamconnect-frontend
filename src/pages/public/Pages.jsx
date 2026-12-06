import { Link, useNavigate } from "react-router-dom";
import { Heart, ShieldCheck, Eye, Target, CheckCircle2 } from "lucide-react";
import { useApp } from "../../context/AppContext.jsx";
import { Button, Card, EmptyState, Head, SERVICE_ICON, Skeleton } from "../../components/ui.jsx";
import { SIZES, estimate } from "../../services/pricing.js";
import { pkr } from "../../utils/format.js";
import { useState, useEffect } from "react";

const Page = ({ eyebrow, title, sub, children }) => (
  <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
    <Head eyebrow={eyebrow} title={title} sub={sub} />
    {children}
  </div>
);

export function About() {
  return (
    <Page
      eyebrow="About us"
      title="Making home shifting organized, reliable and fair"
      sub="KaamConnect connects families and businesses with verified daily-wage crew members and transport providers across Pakistan, starting in Karachi."
    >
      <div className="grid gap-5 md:grid-cols-3">
        {[
          [
            ShieldCheck,
            "Trust first",
            "Every partner is reviewed and every item is tracked, so customers can relax.",
          ],
          [
            Heart,
            "Fair work",
            "Daily-wage crew members see their pay estimate before accepting and build a visible work history.",
          ],
          [
            Eye,
            "Total transparency",
            "Prices are shown up front. Extra charges need customer approval.",
          ],
        ].map(([I, t, d]) => (
          <Card key={t}>
            <I className="text-brand" />
            <h3 className="mt-3 font-extrabold">{t}</h3>
            <p className="mt-1 text-sm text-muted">{d}</p>
          </Card>
        ))}
      </div>
      <Card className="mt-6 flex gap-4">
        <Target className="shrink-0 text-brand" />
        <div>
          <h3 className="font-extrabold">Our mission</h3>
          <p className="mt-1 text-sm text-muted">
            Create employment for daily-wage crew members and give customers a
            safer, more transparent way to shift. Karachi comes first, then
            other major cities.
          </p>
        </div>
      </Card>
    </Page>
  );
}

export function HowItWorks() {
  const steps = [
    ["Create an account", "Sign up as a customer, crew member or driver."],
    [
      "Book your move",
      "Follow the 8-step flow: addresses, size, services, date, inventory and price.",
    ],
    ["We confirm", "The team reviews your booking and confirms it."],
    ["Team assigned", "Verified crew members and a driver accept your job."],
    [
      "Move and track",
      "Scan QR tags as items are packed, loaded and delivered.",
    ],
    ["Rate and review", "Rate your team and report any damage within the app."],
  ];
  return (
    <Page eyebrow="How it works" title="From first tap to the last box">
      <ol className="grid gap-4 md:grid-cols-2">
        {steps.map(([t, d], i) => (
          <li key={t} className="card flex gap-4">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-brand font-extrabold text-white">
              {i + 1}
            </span>
            <div>
              <h3 className="font-extrabold">{t}</h3>
              <p className="text-sm text-muted">{d}</p>
            </div>
          </li>
        ))}
      </ol>
      <div className="mt-8">
        <Link to="/customer/book" className="btn btn-gold">
          Book a Move
        </Link>
      </div>
    </Page>
  );
}

export function Services() {
  const { getServices } = useApp();
  const [services, setServices] = useState(null);
  const [error, setError] = useState(false);

  const load = () => {
    setError(false);
    setServices(null);
    getServices().then(setServices).catch(() => setError(true));
  };

  useEffect(() => {
    load();
  }, []);

  if (services === null && !error) return <Skeleton />;

  return (
    <Page
      eyebrow="Services"
      title="Choose only what you need"
      sub="Mix and match loading, packing, labour and transport in a single booking."
    >
      {error ? (
        <EmptyState
          title="Couldn't load services"
          text="Something went wrong talking to the server. Please try again."
          action={<Button onClick={load}>Retry</Button>}
        />
      ) : (
      <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services
          .filter((s) => s.active)
          .map((s) => {
            const I = SERVICE_ICON[s.id];
            return (
              <Card key={s.id}>
                <span className="grid h-12 w-12 place-items-center rounded-2xl bg-mint text-brand">
                  <I size={22} />
                </span>
                <h3 className="mt-3 text-lg font-extrabold">{s.name}</h3>
                <p className="mt-1 text-sm text-muted">{s.desc}</p>
                <p className="mt-3 text-sm">
                  From <b className="text-brand">{pkr(s.price)}</b>{" "}
                  <span className="text-xs text-muted">(estimated rate)</span>
                </p>
              </Card>
            );
          })}
      </div>
      <div className="mt-8 flex flex-wrap gap-3">
        <Link to="/labour-booking" className="btn btn-outline">
          Labour booking
        </Link>
        <Link to="/transport-booking" className="btn btn-outline">
          Transport booking
        </Link>
        <Link to="/customer/book" className="btn btn-primary">
          Full house shifting
        </Link>
      </div>
      </>
      )}
    </Page>
  );
}

export function Pricing() {
  const { getServices, getSettings } = useApp();
  const [services, setServices] = useState([]);
  const [settings, setSettings] = useState({ platformFeePct: 8, perKm: 120 });
  const [size, setSize] = useState("2 Bedrooms");
  const [km, setKm] = useState(15);

  useEffect(() => {
    getServices().then(setServices);
    getSettings().then(setSettings);
  }, []);

  const e = estimate(
    {
      houseSize: size,
      services: services.filter((s) => s.active).map((s) => s.id),
      distanceKm: km,
      vehicle: "mazda",
    },
    services,
    settings,
  );

  return (
    <Page
      eyebrow="Pricing"
      title="Clear prices, no surprises"
      sub="These are estimated rates. The final price is confirmed before your move."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <h3 className="mb-3 font-extrabold">Service rates</h3>
          <ul className="divide-y divide-line">
            {services
              .filter((s) => s.active)
              .map((s) => (
                <li key={s.id} className="flex justify-between py-2.5 text-sm">
                  <span>{s.name}</span>
                  <b>{pkr(s.price)}</b>
                </li>
              ))}
            <li className="flex justify-between py-2.5 text-sm">
              <span>Per extra km (transport)</span>
              <b>{pkr(settings.perKm)}</b>
            </li>
            <li className="flex justify-between py-2.5 text-sm">
              <span>Platform fee</span>
              <b>{settings.platformFeePct}%</b>
            </li>
          </ul>
          <p className="mt-3 text-xs text-muted">
            Base rates scale with house size and vehicle type.
          </p>
        </Card>
        <Card>
          <h3 className="mb-3 font-extrabold">
            Quick estimate (all services, Mazda)
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm font-semibold">
              House size
              <select
                className="input mt-1"
                value={size}
                onChange={(e) => setSize(e.target.value)}
              >
                {SIZES.map((s) => (
                  <option key={s}>{s}</option>
                ))}
              </select>
            </label>
            <label className="text-sm font-semibold">
              Distance (km)
              <input
                className="input mt-1"
                type="number"
                min="1"
                max="1500"
                value={km}
                onChange={(e) => setKm(Math.max(1, +e.target.value || 1))}
              />
            </label>
          </div>
          <ul className="mt-4 grid gap-1 text-sm">
            {e.lines.map((l) => (
              <li key={l.label} className="flex justify-between">
                <span>{l.label}</span>
                <b>{pkr(l.amount)}</b>
              </li>
            ))}
            <li className="flex justify-between text-muted">
              <span>Platform fee ({settings.platformFeePct}%)</span>
              <b>{pkr(e.fee)}</b>
            </li>
            <li className="mt-2 flex justify-between border-t border-line pt-2 text-lg font-extrabold">
              <span>Estimated total</span>
              <span className="text-brand">{pkr(e.total)}</span>
            </li>
          </ul>
          <Link to="/customer/book" className="btn btn-primary mt-4 w-full">
            Get an exact estimate
          </Link>
        </Card>
      </div>
      <p className="mt-6 flex items-center gap-2 text-sm text-muted">
        <CheckCircle2 size={16} className="text-brand" /> Any extra charge
        during the move needs your approval first.
      </p>
    </Page>
  );
}
