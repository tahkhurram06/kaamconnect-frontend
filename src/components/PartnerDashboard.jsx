import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Wallet,
  CheckCircle2,
  Briefcase,
  Star,
  ShieldCheck,
  MapPin,
  Calendar,
  Clock,
  QrCode,
  Lock,
  Truck,
} from "lucide-react";
import { useApp } from "../context/AppContext.jsx";
import { useUI } from "../context/UIContext.jsx";
import useAutoRefresh from "../hooks/useAutoRefresh.js";
import useDriverLocationBroadcast from "../hooks/useDriverLocationBroadcast.js";
import { partnerPay } from "../services/pricing.js";
import {
  ROLE_LABEL,
  area,
  fmtDate,
  fmtTime,
  lastMonths,
  pkr,
} from "../utils/format.js";
import { chartTheme } from "../utils/charts.js";
import {
  Avatar,
  Badge,
  Button,
  Card,
  EmptyState,
  Modal,
  Progress,
  Skeleton,
  Stars,
  Stat,
  StatusBadge,
  Switch,
  Tabs,
} from "./ui.jsx";
import VerificationForm from "./VerificationForm.jsx";
import ItemTracker from "./ItemTracker.jsx";
import PushAlerts from "./PushAlerts.jsx";

function JobCard({ b, role, mode, onItems, onChanged }) {
  const { acceptJob, rejectJob, dropJob, setBookingStatus } = useApp();
  const { toast, confirm } = useUI();
  const pay = partnerPay(b, role);
  const [busy, setBusy] = useState(false);

  const doAccept = async () => {
    setBusy(true);
    try {
      await acceptJob(b.id);
      toast.success("Job accepted. Check Assigned jobs.");
      onChanged();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not accept this job.");
    } finally {
      setBusy(false);
    }
  };
  const doReject = async () => {
    setBusy(true);
    try {
      await rejectJob(b.id);
      toast.info("Job declined.");
      onChanged();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not decline this job.");
    } finally {
      setBusy(false);
    }
  };
  const doDrop = async () => {
    if (
      await confirm({
        title: "Drop out of this job?",
        message: `${b.id} will go back to other partners and the customer will be told you can't do it. Please only do this if you really can't make it. You won't be offered this job again.`,
        danger: true,
        confirmLabel: "Drop out",
      })
    ) {
      setBusy(true);
      try {
        await dropJob(b.id);
        toast.info("You dropped out of this job.");
        onChanged();
      } catch (error) {
        toast.error(error.response?.data?.message || "Could not drop out of this job.");
      } finally {
        setBusy(false);
      }
    }
  };
  const doStart = async () => {
    setBusy(true);
    try {
      await setBookingStatus(b.id, "In Progress");
      toast.success("Job started.");
      onChanged();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not start this job.");
    } finally {
      setBusy(false);
    }
  };
  const doComplete = async () => {
    if (
      await confirm({
        title: "Mark job completed?",
        message: `This tells the customer that ${b.id} is finished.`,
        confirmLabel: "Mark completed",
      })
    ) {
      setBusy(true);
      try {
        await setBookingStatus(b.id, "Completed");
        toast.success("Job completed. Well done!");
        onChanged();
      } catch (error) {
        toast.error(error.response?.data?.message || "Could not complete this job.");
      } finally {
        setBusy(false);
      }
    }
  };

  return (
    <Card className="anim-up grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="font-extrabold">
          {b.id}{" "}
          <span className="font-semibold text-muted">· {b.houseSize}</span>
        </p>
        <StatusBadge status={b.status} />
      </div>
      <div className="grid gap-1 text-sm">
        <p className="flex items-center gap-2">
          <MapPin size={15} className="text-brand" aria-hidden="true" />
          {mode === "available" ? (
            <>
              {area(b.pickup)} to {area(b.dropoff)}{" "}
              <span className="text-xs text-muted">
                (full address after accepting)
              </span>
            </>
          ) : (
            <>
              {b.pickup} to {b.dropoff}
            </>
          )}
        </p>
        <p className="flex items-center gap-2">
          <Calendar size={15} className="text-brand" aria-hidden="true" />
          {fmtDate(b.date)}{" "}
          <Clock size={15} className="ml-2 text-brand" aria-hidden="true" />
          {fmtTime(b.time)}
        </p>
        <p className="text-muted">
          Distance about {b.distanceKm} km
          {b.workersNeeded > 0 && ` · ${b.workersNeeded} workers needed`}
          {b.workersNeeded > 0 && b.femaleOnly ? " · female crew members only" : ""}
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm">
          Your estimated pay <b className="text-lg text-brand">{pkr(pay)}</b>
        </p>
        <div className="flex flex-wrap gap-2">
          {mode === "available" && (
            <>
              <Button size="sm" variant="ghost" disabled={busy} onClick={doReject}>
                Decline
              </Button>
              <Button size="sm" disabled={busy} onClick={doAccept}>
                {busy ? "Accepting..." : "Accept job"}
              </Button>
            </>
          )}
          {mode === "assigned" && (
            <>
              <Button
                size="sm"
                variant="outline"
                icon={QrCode}
                onClick={() => onItems(b)}
              >
                Items
              </Button>
              {b.status === "Assigned" && (
                <Button size="sm" variant="ghost" disabled={busy} onClick={doDrop}>
                  Drop out
                </Button>
              )}
              {b.status === "Assigned" && (
                <Button size="sm" disabled={busy} onClick={doStart}>
                  {busy ? "Starting..." : "Start job"}
                </Button>
              )}
              {b.status === "In Progress" && (
                <Button size="sm" disabled={busy} onClick={doComplete}>
                  {busy ? "Completing..." : "Mark completed"}
                </Button>
              )}
            </>
          )}
          <Link
            to={`/booking/${b.id}`}
            className="btn btn-outline btn-sm"
            aria-disabled={mode === "available"}
            style={mode === "available" ? { display: "none" } : undefined}
          >
            Details
          </Link>
        </div>
      </div>
    </Card>
  );
}

export default function PartnerDashboard({ role }) {
  const { user, updateUser, getAvailableBookings, getMyPartnerBookings } =
    useApp();
  const { toast, theme } = useUI();
  const ct = chartTheme(theme === "dark");
  const [tab, setTab] = useState("overview");
  const [itemsFor, setItemsFor] = useState(null);
  const [available, setAvailable] = useState([]);
  const [mine, setMine] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const isW = role === "worker";
  const status = user.verification?.status || "Not_Submitted";
  const verified = status === "Verified";

  const refresh = () => {
    const availPromise =
      verified && user.available ? getAvailableBookings() : Promise.resolve([]);
    return Promise.all([availPromise, getMyPartnerBookings()]).then(
      ([avail, myJobs]) => {
        setAvailable(avail);
        setMine(myJobs);
        setLoadError(false);
      },
      () => setLoadError(true),
    );
  };

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, []);

  // Keeps new/changed jobs visible without a manual reload, same as the customer dashboard.
  useAutoRefresh(refresh);

  const liveJob =
    role === "driver" ? mine.find((b) => b.status === "In Progress") : null;
  const { error: locationError } = useDriverLocationBroadcast(liveJob?.id);

  if (loading) return <Skeleton />;
  if (loadError) {
    return (
      <EmptyState
        title="Couldn't load your dashboard"
        text="Something went wrong talking to the server. Please try again."
        action={<Button onClick={() => { setLoading(true); refresh().finally(() => setLoading(false)); }}>Retry</Button>}
      />
    );
  }

  const assigned = mine.filter(
    (b) => !["Completed", "Cancelled"].includes(b.status),
  );
  const done = mine.filter((b) => b.status === "Completed");
  const earnings = done.reduce((s, b) => s + partnerPay(b, role), 0);
  const reviews = user.reviewsAbout || [];
  const avg = reviews.length
    ? reviews.reduce((s, r) => s + r.stars, 0) / reviews.length
    : 0;
  const fields = [
    user.name,
    user.phone,
    user.address,
    user.gender,
    status !== "Not_Submitted",
    ...(isW ? [] : [user.vehicleReg]),
  ];
  const completion = Math.round(
    (fields.filter(Boolean).length / fields.length) * 100,
  );
  const chart = lastMonths(6).map((m) => ({
    month: m.label,
    earnings: done
      .filter((b) => b.date.startsWith(m.key))
      .reduce((s, b) => s + partnerPay(b, role), 0),
  }));

  const onAvailabilityChange = async (v) => {
    try {
      await updateUser(user.id, { available: v });
      toast.info(v ? "You are now available." : "You will not receive new jobs.");
      refresh();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update availability.");
    }
  };

  return (
    <div className="grid gap-6">
      <div className="anim-up flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-deep p-6 text-white">
        <div className="flex items-center gap-4">
          <Avatar src={user.profileImage} name={user.name} size={64} tone="bg-gold text-ink" />
          <div>
            <h1 className="text-2xl font-extrabold">{user.name}</h1>
            <p className="text-sm text-white/70">
              {ROLE_LABEL[role]} · {user.address || "Add your area in Profile"}
            </p>
            <div className="mt-1 flex items-center gap-2">
              <StatusBadge status={status.replace("_", " ")} />
              {avg > 0 && (
                <span className="flex items-center gap-1 text-sm">
                  <Star size={14} className="fill-gold text-gold" />{" "}
                  {avg.toFixed(1)}
                </span>
              )}
            </div>
          </div>
        </div>
        <label className="flex items-center gap-3 rounded-2xl bg-white/10 px-4 py-3 text-sm font-bold">
          {user.available ? "Available for jobs" : "Not available"}
          <Switch
            label="Availability"
            checked={user.available}
            onChange={onAvailabilityChange}
          />
        </label>
      </div>

      <Tabs
        value={tab}
        onChange={setTab}
        tabs={[
          { id: "overview", label: "Overview" },
          { id: "jobs", label: `Jobs (${available.length + assigned.length})` },
          { id: "verification", label: "Verification" },
          { id: "reviews", label: "Reviews" },
        ]}
      />

      {tab === "overview" && (
        <div className="grid gap-6">
          <PushAlerts />
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <Stat
              icon={Wallet}
              label="Estimated earnings"
              value={pkr(earnings)}
              tone="gold"
            />
            <Stat
              icon={CheckCircle2}
              label="Completed jobs"
              value={done.length}
            />
            <Stat
              icon={Briefcase}
              label="Assigned now"
              value={assigned.length}
            />
            <Stat
              icon={Star}
              label="Average rating"
              value={avg ? avg.toFixed(1) : "-"}
              tone="gold"
            />
          </div>
          <div className="grid gap-6 lg:grid-cols-3">
            <Card className="min-w-0 lg:col-span-2">
              <p className="mb-3 font-extrabold">Earnings, last 6 months</p>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chart}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke={ct.grid}
                      vertical={false}
                    />
                    <XAxis dataKey="month" tickLine={false} axisLine={false} />
                    <YAxis tickLine={false} axisLine={false} width={50} />
                    <Tooltip
                      formatter={(v) => pkr(v)}
                      cursor={{ fill: ct.cursor }}
                      {...ct.tooltip}
                    />
                    <Bar
                      dataKey="earnings"
                      fill="#0B5D4B"
                      radius={[8, 8, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <p className="mt-2 text-xs text-muted">
                Earnings shown are estimates based on current rates. Payout
                details are confirmed by our team.
              </p>
            </Card>
            <Card className="grid content-start gap-4">
              <div>
                <div className="mb-1 flex justify-between text-sm font-bold">
                  <span>Profile completion</span>
                  <span>{completion}%</span>
                </div>
                <Progress value={completion} />
              </div>
              <div className="flex items-center gap-2 text-sm">
                <ShieldCheck size={18} className="text-brand" /> Verification:{" "}
                <StatusBadge status={status.replace("_", " ")} />
              </div>
              {!isW && (
                <div className="rounded-2xl bg-mint p-3 text-sm">
                  <p className="flex items-center gap-2 font-extrabold">
                    <Truck size={16} /> Vehicle details
                  </p>
                  <p className="mt-1">
                    {user.vehicleType || "Not added"} · {user.vehicleReg || "-"}
                  </p>
                  <p className="text-xs text-muted">
                    Capacity: {user.vehicleCapacity || "-"}
                  </p>
                </div>
              )}
              {!verified && (
                <Button onClick={() => setTab("verification")}>
                  Complete verification
                </Button>
              )}
              <Link to="/profile" className="btn btn-outline">
                Edit profile
              </Link>
            </Card>
          </div>
        </div>
      )}

      {tab === "jobs" && (
        <div className="grid gap-6">
          {!verified && (
            <div className="flex items-start gap-3 rounded-2xl bg-sand p-4 text-sm text-amber-950 dark:text-amber-100">
              <Lock size={18} className="mt-0.5 shrink-0" /> Complete
              verification and wait for approval before you can accept jobs.
            </div>
          )}
          {verified && !user.available && (
            <div className="rounded-2xl bg-sand p-4 text-sm text-amber-950 dark:text-amber-100">
              You are marked unavailable. Turn availability on to see new jobs.
            </div>
          )}
          {liveJob && (
            <div className="flex items-center gap-2 rounded-2xl bg-mint p-4 text-sm font-semibold text-brand">
              <Truck size={16} />
              {locationError
                ? `Live location for ${liveJob.id} unavailable: ${locationError}`
                : `Sharing your live location with the customer for ${liveJob.id}.`}
            </div>
          )}
          <section>
            <h2 className="mb-3 text-lg font-extrabold">Available jobs</h2>
            {available.length ? (
              <div className="grid gap-4 lg:grid-cols-2">
                {available.map((b) => (
                  <JobCard
                    key={b.id}
                    b={b}
                    role={role}
                    mode="available"
                    onChanged={refresh}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                icon={Briefcase}
                title="No open jobs right now"
                text="New jobs appear here when bookings matching your skills are confirmed."
              />
            )}
          </section>
          <section>
            <h2 className="mb-3 text-lg font-extrabold">Assigned to you</h2>
            {assigned.length ? (
              <div className="grid gap-4 lg:grid-cols-2">
                {assigned.map((b) => (
                  <JobCard
                    key={b.id}
                    b={b}
                    role={role}
                    mode="assigned"
                    onItems={setItemsFor}
                    onChanged={refresh}
                  />
                ))}
              </div>
            ) : (
              <EmptyState
                title="Nothing assigned"
                text="Accepted jobs will show here."
              />
            )}
          </section>
          <section>
            <h2 className="mb-3 text-lg font-extrabold">Completed</h2>
            {done.length ? (
              <div className="grid gap-4 lg:grid-cols-2">
                {done.map((b) => (
                  <JobCard
                    key={b.id}
                    b={b}
                    role={role}
                    mode="done"
                    onChanged={refresh}
                  />
                ))}
              </div>
            ) : (
              <EmptyState title="No completed jobs yet" />
            )}
          </section>
        </div>
      )}

      {tab === "verification" && <VerificationForm role={role} />}

      {tab === "reviews" &&
        (reviews.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {reviews.map((r) => (
              <Card key={r.id}>
                <div className="flex items-center justify-between">
                  <b>{r.fromName}</b>
                  <Stars value={r.stars} />
                </div>
                <p className="mt-2 text-sm text-muted">{r.comment}</p>
                <p className="mt-2 text-xs text-muted">
                  {r.bookingId} · {fmtDate(r.createdAt)}
                </p>
              </Card>
            ))}
          </div>
        ) : (
          <EmptyState
            icon={Star}
            title="No reviews yet"
            text="Customers can rate you after a completed job."
          />
        ))}

      <Modal
        open={!!itemsFor}
        onClose={() => setItemsFor(null)}
        wide
        title={`Items for ${itemsFor?.id || ""}`}
      >
        {itemsFor && <ItemTracker items={itemsFor.items || []} role={role} />}
      </Modal>
    </div>
  );
}
