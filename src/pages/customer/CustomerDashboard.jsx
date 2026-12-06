import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  CalendarClock,
  ClipboardList,
  CheckCircle2,
  Plus,
  Trash2,
  MapPin,
  QrCode,
  Truck,
  Activity,
} from "lucide-react";
import { useApp } from "../../context/AppContext.jsx";
import { useUI } from "../../context/UIContext.jsx";
import {
  Button,
  Card,
  DataTable,
  EmptyState,
  Field,
  Input,
  Skeleton,
  Stat,
  StatusBadge,
} from "../../components/ui.jsx";
import { daysUntil, fmtDate, fmtTime, pkr, area } from "../../utils/format.js";
import useAutoRefresh from "../../hooks/useAutoRefresh.js";

export const bookingColumns = [
  { key: "id", label: "Booking", render: (b) => <b>{b.id}</b> },
  {
    key: "route",
    label: "Route",
    render: (b) => `${area(b.pickup)} to ${area(b.dropoff)}`,
  },
  { key: "date", label: "Date", render: (b) => fmtDate(b.date) },
  { key: "total", label: "Estimate", render: (b) => pkr(b.estimateTotal) },
  {
    key: "status",
    label: "Status",
    render: (b) => <StatusBadge status={b.status} />,
  },
];

export default function CustomerDashboard() {
  const { user, addAddress, removeAddress, getMyBookings } = useApp();
  const { toast } = useUI();
  const nav = useNavigate();
  const [mine, setMine] = useState([]);
  const [myItems, setMyItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [a, setA] = useState({ label: "", address: "" });
  const [err, setErr] = useState("");

  const refreshCustomerData = async () => {
    const bookings = await getMyBookings();

    setMine(bookings);

    // Booking responses already include their QR-tracked items.
    setMyItems(bookings.flatMap((booking) => booking.items || []));
    setLoadError(false);
  };

  const load = () =>
    refreshCustomerData()
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  // Automatically refresh customer dashboard.
  useAutoRefresh(refreshCustomerData);

  const activeB = mine.filter((b) =>
    ["Pending", "Confirmed", "Assigned", "In Progress"].includes(b.status),
  );
  const completed = mine.filter((b) => b.status === "Completed");
  const upcoming = [...activeB]
    .filter((b) => daysUntil(b.date) >= 0)
    .sort((x, y) => x.date.localeCompare(y.date))[0];
  const live = mine.find((b) => b.status === "In Progress");

  if (loading) return <Skeleton />;
  if (loadError) {
    return (
      <EmptyState
        title="Couldn't load your dashboard"
        text="Something went wrong talking to the server. Please try again."
        action={<Button onClick={() => { setLoading(true); load(); }}>Retry</Button>}
      />
    );
  }

  const addAddr = async () => {
    if (a.label.trim().length < 2 || a.address.trim().length < 8)
      return setErr("Enter a label and a full address.");
    try {
      await addAddress(a.label.trim(), a.address.trim());
      setA({ label: "", address: "" });
      setErr("");
      toast.success("Address saved.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save address.");
    }
  };

  return (
    <div className="grid gap-6">
      <div className="anim-up flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-deep p-6 text-white">
        <div>
          <p className="text-sm text-white/70">Assalam-o-Alaikum</p>
          <h1 className="text-2xl font-extrabold sm:text-3xl">
            Welcome, {user.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-white/70">
            Plan a move, track your items and rate your team.
          </p>
        </div>
        <Button
          variant="gold"
          icon={Plus}
          onClick={() => nav("/customer/book")}
        >
          New booking
        </Button>
      </div>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={ClipboardList} label="Total bookings" value={mine.length} />
        <Stat
          icon={Activity}
          label="Active bookings"
          value={activeB.length}
          tone="gold"
        />
        <Stat icon={CheckCircle2} label="Completed" value={completed.length} />
        <Stat
          icon={QrCode}
          label="Items tracked"
          value={myItems.length}
          tone="gold"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <p className="mb-3 flex items-center gap-2 font-extrabold">
            <CalendarClock className="text-brand" /> Upcoming shifting
          </p>
          {upcoming ? (
            <div className="grid gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-lg font-extrabold">
                  {upcoming.id} · {upcoming.houseSize}
                </p>
                <StatusBadge status={upcoming.status} />
              </div>
              <div className="relative h-8 border-b-2 border-dashed border-line">
                <Truck
                  size={26}
                  className="anim-drive absolute bottom-0 left-0 text-brand"
                  style={{ "--drive": "240px" }}
                />
              </div>
              <p className="flex items-center gap-2 text-sm">
                <MapPin size={15} className="text-brand" /> {upcoming.pickup}{" "}
                <b>to</b> {upcoming.dropoff}
              </p>
              <p className="text-sm">
                {fmtDate(upcoming.date)} at {fmtTime(upcoming.time)} ·{" "}
                <b className="text-brand">
                  {daysUntil(upcoming.date) === 0
                    ? "Today"
                    : `in ${daysUntil(upcoming.date)} day(s)`}
                </b>
              </p>
              <div className="flex gap-2">
                <Link
                  to={`/booking/${upcoming.id}`}
                  className="btn btn-primary btn-sm"
                >
                  Track booking
                </Link>
                <Link to="/customer/qr" className="btn btn-outline btn-sm">
                  QR inventory
                </Link>
              </div>
            </div>
          ) : (
            <EmptyState
              icon={CalendarClock}
              title="No upcoming shifting"
              text="Create a booking and it will appear here."
              action={
                <Link to="/customer/book" className="btn btn-primary">
                  Book a move
                </Link>
              }
            />
          )}
        </Card>
        <Card>
          <p className="mb-3 font-extrabold">Saved addresses</p>
          <ul className="grid gap-2">
            {(user.savedAddresses || []).map((s) => (
              <li
                key={s.id}
                className="flex items-start justify-between gap-2 rounded-xl bg-mint p-3 text-sm"
              >
                <span>
                  <b>{s.label}</b>
                  <br />
                  {s.address}
                </span>
                <button
                  aria-label={`Remove ${s.label}`}
                  onClick={async () => {
                    try {
                      await removeAddress(s.id);
                      toast.info("Address removed.");
                    } catch (error) {
                      toast.error(error.response?.data?.message || "Could not remove address.");
                    }
                  }}
                  className="text-red-700 dark:text-red-400"
                >
                  <Trash2 size={16} />
                </button>
              </li>
            ))}
            {!user.savedAddresses?.length && (
              <li className="text-sm text-muted">No saved addresses yet.</li>
            )}
          </ul>
          <div className="mt-3 grid gap-2">
            <Field label="Label" error={err}>
              <Input
                value={a.label}
                onChange={(x) => setA({ ...a, label: x.target.value })}
                placeholder="Home, Office..."
              />
            </Field>
            <Input
              aria-label="Address"
              value={a.address}
              onChange={(x) => setA({ ...a, address: x.target.value })}
              placeholder="Full address"
            />
            <Button variant="outline" size="sm" onClick={addAddr}>
              Save address
            </Button>
          </div>
        </Card>
      </div>
      {live && (
        <Card className="anim-shake flex flex-wrap items-center justify-between gap-3 bg-sand">
          <p className="font-bold">
            Your move {live.id} is in progress. Follow it live.
          </p>
          <Link to={`/booking/${live.id}`} className="btn btn-gold btn-sm">
            Open live tracking
          </Link>
        </Card>
      )}
      <section>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-extrabold">Booking history</h2>
          <Link
            to="/customer/bookings"
            className="text-sm font-bold text-brand"
          >
            View all
          </Link>
        </div>
        {mine.length ? (
          <DataTable
            columns={bookingColumns}
            rows={mine}
            pageSize={5}
            onRowClick={(b) => nav(`/booking/${b.id}`)}
          />
        ) : (
          <EmptyState title="No bookings yet" />
        )}
      </section>
    </div>
  );
}
