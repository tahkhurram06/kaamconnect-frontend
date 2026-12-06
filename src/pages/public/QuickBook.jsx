import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Users, Truck } from "lucide-react";
import { useApp } from "../../context/AppContext.jsx";
import {
  Button,
  Card,
  EmptyState,
  Field,
  Head,
  Input,
  Select,
  Skeleton,
} from "../../components/ui.jsx";
import { VEHICLES } from "../../services/pricing.js";
import { pkr } from "../../utils/format.js";

const Shell = ({ eyebrow, title, sub, children }) => (
  <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
    <Head eyebrow={eyebrow} title={title} sub={sub} />
    {children}
  </div>
);

function usePublicPricing() {
  const { getServices, getSettings } = useApp();
  const [services, setServices] = useState(null);
  const [settings, setSettings] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    Promise.all([getServices(), getSettings()])
      .then(([sv, st]) => {
        setServices(sv);
        setSettings(st);
      })
      .catch(() => setError(true));
  }, []);

  return { services, settings, error, loading: !error && (!services || !settings) };
}

const Unavailable = ({ eyebrow, title }) => (
  <Shell eyebrow={eyebrow} title="This service isn't available right now">
    <EmptyState
      title={title}
      text="It may be temporarily disabled, or we couldn't reach the server. Please try again later."
      action={
        <Link to="/services" className="btn btn-primary">
          View all services
        </Link>
      }
    />
  </Shell>
);

export function LabourBooking() {
  const { services, settings, error, loading } = usePublicPricing();
  const nav = useNavigate();
  const [workers, setWorkers] = useState(3);
  const [days, setDays] = useState(1);

  if (loading) return <Skeleton />;
  const labourService = services?.find((s) => s.id === "labour");
  if (error || !settings || !labourService) {
    return <Unavailable eyebrow="Labour booking" title="Labour booking unavailable" />;
  }

  const rate = labourService.price;
  const sub = workers * days * rate;
  const fee = Math.round((sub * settings.platformFeePct) / 100);

  return (
    <Shell
      eyebrow="Labour booking"
      title="Hire verified helpers by the day"
      sub="Loaders, packers and helpers for house shifting or any daily job."
    >
      <Card className="grid gap-5 sm:grid-cols-2">
        <Field label="Number of crew members">
          <Input
            type="number"
            min="1"
            max="20"
            value={workers}
            onChange={(e) =>
              setWorkers(Math.min(20, Math.max(1, +e.target.value || 1)))
            }
          />
        </Field>
        <Field label="Number of days">
          <Input
            type="number"
            min="1"
            max="14"
            value={days}
            onChange={(e) =>
              setDays(Math.min(14, Math.max(1, +e.target.value || 1)))
            }
          />
        </Field>
        <div className="rounded-2xl bg-mint p-4 sm:col-span-2">
          <p className="flex items-center gap-2 font-extrabold">
            <Users size={18} /> Estimate
          </p>
          <p className="mt-1 text-sm">
            {workers} crew member(s) x {days} day(s) x {pkr(rate)} ={" "}
            <b>{pkr(sub)}</b>
          </p>
          <p className="text-sm text-muted">
            Platform fee ({settings.platformFeePct}%): {pkr(fee)}
          </p>
          <p className="mt-1 text-xl font-extrabold text-brand">
            {pkr(sub + fee)}
          </p>
          <p className="text-xs text-muted">
            Estimated rate. Final price is confirmed by our team.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <Button onClick={() => nav("/customer/book?mode=labour")}>
            Continue to booking
          </Button>
          <Link to="/services" className="btn btn-ghost">
            View all services
          </Link>
        </div>
      </Card>
    </Shell>
  );
}

export function TransportBooking() {
  const { services, settings, error, loading } = usePublicPricing();
  const nav = useNavigate();
  const [veh, setVeh] = useState("suzuki");
  const [km, setKm] = useState(10);

  if (loading) return <Skeleton />;
  const transportService = services?.find((s) => s.id === "transport");
  if (error || !settings || !transportService) {
    return <Unavailable eyebrow="Transport booking" title="Transport booking unavailable" />;
  }

  const base = transportService.price;
  const v = VEHICLES.find((x) => x.id === veh);
  const sub = Math.round((base + settings.perKm * km) * v.factor);
  const fee = Math.round((sub * settings.platformFeePct) / 100);

  return (
    <Shell
      eyebrow="Transport booking"
      title="Book a pickup, Mazda, Shehzore or truck"
      sub="Pick a vehicle that fits your load. Not sure? Use the inventory planner for a suggestion."
    >
      <Card className="grid gap-5 sm:grid-cols-2">
        <Field label="Vehicle">
          <Select value={veh} onChange={(e) => setVeh(e.target.value)}>
            {VEHICLES.map((x) => (
              <option key={x.id} value={x.id}>
                {x.name}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Approximate distance (km)">
          <Input
            type="number"
            min="1"
            max="1500"
            value={km}
            onChange={(e) =>
              setKm(Math.min(1500, Math.max(1, +e.target.value || 1)))
            }
          />
        </Field>
        <div className="rounded-2xl bg-mint p-4 sm:col-span-2">
          <p className="flex items-center gap-2 font-extrabold">
            <Truck size={18} /> Estimate
          </p>
          <p className="mt-1 text-sm">
            ({pkr(base)} base + {km} km x {pkr(settings.perKm)}) x {v.factor} ={" "}
            <b>{pkr(sub)}</b>
          </p>
          <p className="text-sm text-muted">
            Platform fee ({settings.platformFeePct}%): {pkr(fee)}
          </p>
          <p className="mt-1 text-xl font-extrabold text-brand">
            {pkr(sub + fee)}
          </p>
          <p className="text-xs text-muted">
            Estimated rate. Final price is confirmed by our team.
          </p>
        </div>
        <div className="flex flex-wrap gap-3 sm:col-span-2">
          <Button onClick={() => nav("/customer/book?mode=transport")}>
            Continue to booking
          </Button>
          <Link to="/inventory-planner" className="btn btn-ghost">
            Plan my inventory
          </Link>
        </div>
      </Card>
    </Shell>
  );
}
