import { useState, useEffect } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Users,
  Hammer,
  Truck,
  ClipboardList,
  Wallet,
  BadgeCheck,
  TrendingUp,
  Eye,
} from "lucide-react";
import { useApp } from "../../context/AppContext.jsx";
import { useUI } from "../../context/UIContext.jsx";
import {
  Badge,
  Button,
  Card,
  DataTable,
  EmptyState,
  Field,
  Input,
  Modal,
  Skeleton,
  Stat,
  StatusBadge,
  Switch,
  Textarea,
} from "../../components/ui.jsx";
import { CustomSelect } from "../../components/Pickers.jsx";
import {
  ROLE_PLURAL,
  area,
  fmtDate,
  lastMonths,
  pkr,
} from "../../utils/format.js";
import { chartTheme } from "../../utils/charts.js";

const TABS = [
  "overview",
  "verification",
  "customers",
  "workers",
  "drivers",
  "bookings",
  "complaints",
  "messages",
  "damage",
  "services",
  "notify",
];
const PIE = ["#F2A33A", "#0B5D4B", "#2E8B73", "#0B3F34", "#16A34A", "#B42318"];
const Title = ({ children, sub }) => (
  <div className="mb-4">
    <h1 className="text-2xl font-extrabold">{children}</h1>
    {sub && <p className="text-sm text-muted">{sub}</p>}
  </div>
);

function Overview() {
  const { getAllBookings, getAllUsers } = useApp();
  const { theme } = useUI();
  const ct = chartTheme(theme === "dark");
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const load = () =>
    Promise.all([getAllBookings(), getAllUsers()])
      .then(([b, u]) => {
        setBookings(b);
        setUsers(u);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  if (loading) return <Skeleton />;
  if (loadError) {
    return (
      <EmptyState
        title="Couldn't load the overview"
        text="Something went wrong talking to the server. Please try again."
        action={<Button onClick={() => { setLoading(true); load(); }}>Retry</Button>}
      />
    );
  }

  const done = bookings.filter((b) => b.status === "Completed");
  const gross = done.reduce((s, b) => s + b.estimate.total, 0);
  const fees = done.reduce((s, b) => s + b.estimate.fee, 0);
  const pipeline = bookings
    .filter((b) => ["Confirmed", "Assigned", "In Progress"].includes(b.status))
    .reduce((s, b) => s + b.estimate.total, 0);
  const count = (r) => users.filter((u) => u.role === r).length;
  const months = lastMonths(6).map((m) => ({
    month: m.label,
    bookings: bookings.filter((b) => b.createdAt.startsWith(m.key)).length,
    revenue: done
      .filter((b) => b.date.startsWith(m.key))
      .reduce((s, b) => s + b.estimate.total, 0),
  }));
  const statuses = [
    "Pending",
    "Confirmed",
    "Assigned",
    "In Progress",
    "Completed",
    "Cancelled",
  ]
    .map((s) => ({
      name: s,
      value: bookings.filter((b) => b.status === s).length,
    }))
    .filter((s) => s.value);
  const pendingV = users.filter(
    (u) => u.verification?.status === "Pending_Review",
  ).length;
  return (
    <div className="grid gap-6">
      <Title sub="A live view of the whole platform.">Dashboard overview</Title>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat icon={Users} label="Customers" value={count("customer")} />
        <Stat icon={Hammer} label="Crew members" value={count("worker")} />
        <Stat
          icon={Truck}
          label="Drivers"
          value={count("driver")}
          tone="gold"
        />
        <Stat
          icon={ClipboardList}
          label="Total bookings"
          value={bookings.length}
          tone="gold"
        />
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <Stat
          icon={Wallet}
          label="Completed booking value"
          value={pkr(gross)}
        />
        <Stat
          icon={TrendingUp}
          label="Platform fees earned"
          value={pkr(fees)}
          tone="gold"
        />
        <Stat icon={Wallet} label="Value in progress" value={pkr(pipeline)} />
      </div>
      {pendingV > 0 && (
        <Card className="flex flex-wrap items-center justify-between gap-3 bg-sand">
          <p className="flex items-center gap-2 font-bold">
            <BadgeCheck className="text-brand" /> {pendingV} verification
            request(s) waiting
          </p>
          <Link to="/admin/verification" className="btn btn-gold btn-sm">
            Review now
          </Link>
        </Card>
      )}
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="min-w-0 lg:col-span-2">
          <p className="mb-3 font-extrabold">Revenue (completed bookings)</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={months}>
                <defs>
                  <linearGradient id="rv" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0B5D4B" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#0B5D4B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke={ct.grid}
                  vertical={false}
                />
                <XAxis dataKey="month" tickLine={false} axisLine={false} />
                <YAxis tickLine={false} axisLine={false} width={56} />
                <Tooltip formatter={(v) => pkr(v)} {...ct.tooltip} />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#0B5D4B"
                  strokeWidth={3}
                  fill="url(#rv)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>
        <Card className="min-w-0">
          <p className="mb-3 font-extrabold">Bookings by status</p>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statuses}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={45}
                  outerRadius={80}
                  paddingAngle={3}
                >
                  {statuses.map((s, i) => (
                    <Cell key={s.name} fill={PIE[i % PIE.length]} />
                  ))}
                </Pie>
                <Tooltip {...ct.tooltip} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
      <Card>
        <p className="mb-3 font-extrabold">New bookings per month</p>
        <div className="h-56">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={months}>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke={ct.grid}
                vertical={false}
              />
              <XAxis dataKey="month" tickLine={false} axisLine={false} />
              <YAxis
                allowDecimals={false}
                tickLine={false}
                axisLine={false}
                width={30}
              />
              <Tooltip cursor={{ fill: ct.cursor }} {...ct.tooltip} />
              <Bar dataKey="bookings" fill="#F2A33A" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}
function Verification() {
  const { getAllVerifications, reviewVerification } = useApp();
  const { toast } = useUI();
  const [verifications, setVerifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sel, setSel] = useState(null);
  const [reason, setReason] = useState("");
  const [loadError, setLoadError] = useState(false);
  const [deciding, setDeciding] = useState(false);

  const refresh = () =>
    getAllVerifications()
      .then((v) => { setVerifications(v); setLoadError(false); })
      .catch(() => setLoadError(true));

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton />;
  if (loadError) {
    return (
      <EmptyState
        title="Couldn't load verifications"
        text="Something went wrong talking to the server. Please try again."
        action={<Button onClick={() => { setLoading(true); refresh().finally(() => setLoading(false)); }}>Retry</Button>}
      />
    );
  }

  const pending = verifications.filter((v) => v.status === "Pending_Review");
  const decide = async (ok) => {
    if (!ok && reason.trim().length < 5)
      return toast.error("Give a reason of at least 5 characters.");
    setDeciding(true);
    try {
      await reviewVerification(sel.user.id, ok, reason.trim());
      toast.success(
        ok
          ? `${sel.user.name} is now verified.`
          : `${sel.user.name} was rejected.`,
      );
      setSel(null);
      setReason("");
      refresh();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not submit this review.");
    } finally {
      setDeciding(false);
    }
  };
  const d = sel || {};
  return (
    <div>
      <Title sub="Approve or reject crew member and driver documents. Nothing is checked automatically against government records.">
        Verification queue
      </Title>
      {pending.length === 0 ? (
        <EmptyState
          icon={BadgeCheck}
          title="Nothing to review"
          text="New submissions from workers and drivers appear here."
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {pending.map((v) => (
            <Card
              key={v.userId}
              className="flex items-center justify-between gap-3"
            >
              <div>
                <p className="font-extrabold">{v.user.name}</p>
                <p className="text-sm capitalize text-muted">
                  {v.user.role} · submitted {fmtDate(v.submittedAt)}
                </p>
              </div>
              <Button size="sm" icon={Eye} onClick={() => setSel(v)}>
                Review
              </Button>
            </Card>
          ))}
        </div>
      )}
      <Modal
        open={!!sel}
        onClose={() => setSel(null)}
        wide
        title={`Review: ${sel?.user?.name || ""}`}
        footer={
          <>
            <Button variant="danger" disabled={deciding} onClick={() => decide(false)}>
              Reject
            </Button>
            <Button disabled={deciding} onClick={() => decide(true)}>Approve</Button>
          </>
        }
      >
        {sel && (
          <div className="grid gap-4 text-sm">
            <div className="grid gap-2 sm:grid-cols-2">
              {[
                ["Full name", d.fullName],
                ["CNIC", d.cnic],
                ["Phone", d.phone],
                ["Address", d.address],
                ["Licence", d.licence],
                ["Vehicle reg.", d.vehicleReg],
                ["Vehicle type", d.vehicleType],
              ]
                .filter(([, v]) => v)
                .map(([k, v]) => (
                  <p key={k}>
                    <b>{k}:</b> {v}
                  </p>
                ))}
            </div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["Selfie", d.selfie],
                ["CNIC front", d.cnicFront],
                ["CNIC back", d.cnicBack],
                [
                  "Vehicle",
                  Array.isArray(d.vehiclePhotos)
                    ? d.vehiclePhotos[0]
                    : d.vehiclePhotos,
                ],
              ]
                .filter(([l]) =>
                  sel.user.role === "driver" ? l !== "Selfie" : l !== "Vehicle",
                )
                .map(([l, src]) => (
                  <figure key={l}>
                    {src ? (
                      <img
                        src={src}
                        alt={l}
                        className="h-24 w-full rounded-xl object-cover"
                      />
                    ) : (
                      <div className="grid h-24 place-items-center rounded-xl bg-line text-xs text-muted">
                        No image
                      </div>
                    )}
                    <figcaption className="mt-1 text-center text-xs font-bold">
                      {l}
                    </figcaption>
                  </figure>
                ))}
            </div>
            <Field label="Reason (required when rejecting)">
              <Textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g. CNIC photo is blurry"
              />
            </Field>
          </div>
        )}
      </Modal>
    </div>
  );
}

function People({ role }) {
  const { getAllUsers, getAllBookings, toggleBlock } = useApp();
  const { toast, confirm } = useUI();
  const [users, setUsers] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [view, setView] = useState(null);
  const partner = role !== "customer";

  const refresh = () =>
    Promise.all([getAllUsers(), getAllBookings()])
      .then(([u, b]) => {
        setUsers(u);
        setBookings(b);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton />;
  if (loadError) {
    return (
      <EmptyState
        title="Couldn't load users"
        text="Something went wrong talking to the server. Please try again."
        action={<Button onClick={() => { setLoading(true); refresh().finally(() => setLoading(false)); }}>Retry</Button>}
      />
    );
  }

  const rows = users
    .filter((u) => u.role === role)
    .map((u) => ({
      ...u,
      state: u.blocked ? "Blocked" : "Active",
      vstatus: u.verification?.status || "Not_Submitted",
      bookingsCount: bookings.filter(
        (b) =>
          b.customerId === u.id ||
          (b.workers || []).some((w) => w.workerId === u.id) ||
          b.driverId === u.id,
      ).length,
    }));
  const block = async (u) => {
    if (
      await confirm({
        title: `${u.blocked ? "Unblock" : "Block"} ${u.name}?`,
        message: u.blocked
          ? "They will be able to log in again."
          : "They will not be able to log in.",
        danger: !u.blocked,
        confirmLabel: u.blocked ? "Unblock" : "Block",
      })
    ) {
      try {
        await toggleBlock(u.id);
        toast.success(u.blocked ? "User unblocked." : "User blocked.");
        refresh();
      } catch (error) {
        toast.error(error.response?.data?.message || "Could not update this user.");
      }
    }
  };
  const cols = [
    { key: "name", label: "Name", render: (u) => <b>{u.name}</b> },
    { key: "email", label: "Email" },
    { key: "phone", label: "Phone" },
    ...(partner
      ? [
          {
            key: "vstatus",
            label: "Verification",
            render: (u) => <StatusBadge status={u.vstatus.replace("_", " ")} />,
          },
        ]
      : []),
    { key: "bookingsCount", label: "Bookings" },
    {
      key: "state",
      label: "Account",
      render: (u) => <StatusBadge status={u.state} />,
    },
    {
      key: "act",
      label: "",
      render: (u) => (
        <div className="flex gap-1">
          <Button
            size="sm"
            variant="outline"
            onClick={(e) => {
              e.stopPropagation();
              setView(u);
            }}
          >
            View
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={(e) => {
              e.stopPropagation();
              block(u);
            }}
          >
            {u.blocked ? "Unblock" : "Block"}
          </Button>
        </div>
      ),
    },
  ];
  return (
    <div>
      <Title
        sub={`Search, filter and manage ${ROLE_PLURAL[role].toLowerCase()}.`}
      >
        {ROLE_PLURAL[role]}
      </Title>
      <DataTable
        columns={cols}
        rows={rows}
        searchKeys={["name", "email", "phone"]}
        filter={
          partner
            ? {
                key: "vstatus",
                label: "All verification",
                options: [
                  "Verified",
                  "Pending_Review",
                  "Rejected",
                  "Not_Submitted",
                ],
              }
            : {
                key: "state",
                label: "All accounts",
                options: ["Active", "Blocked"],
              }
        }
      />
      <Modal
        open={!!view}
        onClose={() => setView(null)}
        title={view?.name || ""}
      >
        {view && (
          <div className="grid gap-1 text-sm">
            <p>
              <b>Email:</b> {view.email}
            </p>
            <p>
              <b>Phone:</b> {view.phone || "-"}
            </p>
            <p>
              <b>Address:</b> {view.address || "-"}
            </p>
            <p>
              <b>Gender:</b> {view.gender || "-"}
            </p>
            <p>
              <b>Joined:</b> {fmtDate(view.joinedAt)}
            </p>
            {view.vehicleType && (
              <p>
                <b>Vehicle:</b> {view.vehicleType} · {view.vehicleReg}
              </p>
            )}
            {partner && (
              <p>
                <b>Availability:</b>{" "}
                {view.available ? "Available" : "Unavailable"}
              </p>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
function Bookings() {
  const { getAllBookings, getUsersByRole, setBookingStatus, assign } = useApp();
  const { toast } = useUI();
  const nav = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [sel, setSel] = useState(null);
  const [ws, setWs] = useState([]);
  const [dr, setDr] = useState("");
  const [saving, setSaving] = useState(false);

  const refresh = () =>
    Promise.all([getAllBookings(), getUsersByRole()])
      .then(([b, u]) => {
        setBookings(b);
        setUsers(u);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton />;
  if (loadError) {
    return (
      <EmptyState
        title="Couldn't load bookings"
        text="Something went wrong talking to the server. Please try again."
        action={<Button onClick={() => { setLoading(true); refresh().finally(() => setLoading(false)); }}>Retry</Button>}
      />
    );
  }

  const rows = bookings.map((b) => ({
    ...b,
    customer: b.customer?.name,
    total: b.estimate.total,
  }));
  const open = (b) => {
    setSel(b);
    // b.workers holds BookingWorker join rows ({ workerId, worker: {...} }), not raw ids
    setWs((b.workers || []).map((w) => w.workerId));
    setDr(b.driverId || "");
  };
  const verifiedW = users.filter(
    (u) =>
      u.role === "worker" &&
      u.available &&
      u.verification?.status === "Verified" &&
      (!sel?.femaleOnly || u.gender === "female"),
  );
  const verifiedD = users.filter(
    (u) => u.role === "driver" && u.available && u.verification?.status === "Verified",
  );
  const needsWorkers = (sel?.workersNeeded || 0) > 0;
  const needsDriver = !!sel?.servicesIds?.includes("transport");
  const save = async () => {
    setSaving(true);
    try {
      await assign(sel.id, ws, dr);
      toast.success(`Team assigned to ${sel.id}.`);
      setSel(null);
      refresh();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not assign team.");
    } finally {
      setSaving(false);
    }
  };
  const cols = [
    { key: "id", label: "Booking", render: (b) => <b>{b.id}</b> },
    { key: "customer", label: "Customer" },
    {
      key: "route",
      label: "Route",
      render: (b) => `${area(b.pickup)} to ${area(b.dropoff)}`,
    },
    { key: "date", label: "Date", render: (b) => fmtDate(b.date) },
    { key: "total", label: "Total", render: (b) => pkr(b.total) },
    {
      key: "status",
      label: "Status",
      render: (b) => <StatusBadge status={b.status} />,
    },
    {
      key: "act",
      label: "Actions",
      render: (b) => (
        <div
          className="flex flex-wrap gap-1"
          onClick={(e) => e.stopPropagation()}
        >
          {b.status === "Pending" && (
            <Button
              size="sm"
              onClick={async () => {
                try {
                  await setBookingStatus(b.id, "Confirmed");
                  toast.success(`${b.id} confirmed.`);
                  refresh();
                } catch (error) {
                  toast.error(error.response?.data?.message || "Could not confirm booking.");
                }
              }}
            >
              Confirm
            </Button>
          )}
          {["Confirmed", "Assigned"].includes(b.status) && (
            <Button size="sm" variant="outline" onClick={() => open(b)}>
              Assign team
            </Button>
          )}
          <Link to={`/booking/${b.id}`} className="btn btn-ghost btn-sm">
            View
          </Link>
        </div>
      ),
    },
  ];
  return (
    <div>
      <Title sub="Confirm new bookings and assign verified workers and drivers.">
        Bookings
      </Title>
      <DataTable
        columns={cols}
        rows={rows}
        searchKeys={["id", "customer", "pickup", "dropoff"]}
        filter={{
          key: "status",
          label: "All statuses",
          options: [
            "Pending",
            "Confirmed",
            "Assigned",
            "In Progress",
            "Completed",
            "Cancelled",
          ],
        }}
        onRowClick={(b) => nav(`/booking/${b.id}`)}
      />
      <Modal
        open={!!sel}
        onClose={() => setSel(null)}
        title={`Assign team: ${sel?.id || ""}`}
        footer={
          <>
            <Button variant="ghost" onClick={() => setSel(null)}>
              Cancel
            </Button>
            <Button
              disabled={saving || (needsWorkers && ws.length === 0) || (needsDriver && !dr)}
              onClick={save}
            >
              {saving ? "Saving..." : "Save assignment"}
            </Button>
          </>
        }
      >
        {sel && (
          <div className="grid gap-4">
            <p className="text-sm text-muted">
              {needsWorkers
                ? `${sel.workersNeeded} crew member(s) needed${sel.femaleOnly ? " · female workers only" : ""}. Only available partners are listed.`
                : "This booking does not need crew members, only a driver."}
            </p>
            {needsWorkers && (
              <fieldset>
                <legend className="mb-1 text-sm font-bold">Crew members</legend>
                {verifiedW.length ? (
                  verifiedW.map((w) => (
                    <label
                      key={w.id}
                      className="flex items-center gap-2 py-1 text-sm"
                    >
                      <input
                        type="checkbox"
                        className="h-4 w-4 accent-brand"
                        checked={ws.includes(w.id)}
                        onChange={() =>
                          setWs(
                            ws.includes(w.id)
                              ? ws.filter((x) => x !== w.id)
                              : [...ws, w.id],
                          )
                        }
                      />{" "}
                      {w.name}
                    </label>
                  ))
                ) : (
                  <p className="text-sm text-muted">
                    No available crew members match.
                  </p>
                )}
              </fieldset>
            )}
            {needsDriver && (
              <Field label="Driver">
                <CustomSelect
                  value={dr}
                  onChange={setDr}
                  options={[
                    { value: "", label: "No driver" },
                    ...verifiedD.map((d) => ({ value: d.id, label: d.name })),
                  ]}
                />
              </Field>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
function Complaints() {
  const { getAllComplaints, getAllUsers, updateComplaint } = useApp();
  const { toast } = useUI();
  const [complaints, setComplaints] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [sel, setSel] = useState(null);

  const refresh = () =>
    Promise.all([getAllComplaints(), getAllUsers()])
      .then(([c, u]) => {
        setComplaints(c);
        setUsers(u);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton />;
  if (loadError) {
    return (
      <EmptyState
        title="Couldn't load complaints"
        text="Something went wrong talking to the server. Please try again."
        action={<Button onClick={() => { setLoading(true); refresh().finally(() => setLoading(false)); }}>Retry</Button>}
      />
    );
  }

  const rows = complaints.map((c) => ({
    ...c,
    from: users.find((u) => u.id === c.userId)?.name,
    status: c.status.replace("_", " "),
  }));
  const set = async (c, s) => {
    try {
      await updateComplaint(c.id, s);
      setSel({ ...c, status: s });
      toast.success(`Ticket marked ${s}.`);
      refresh();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update ticket.");
    }
  };
  return (
    <div>
      <Title sub="Customer and partner support tickets.">Complaints</Title>
      <DataTable
        rows={rows}
        searchKeys={["subject", "from", "bookingId"]}
        filter={{
          key: "status",
          label: "All statuses",
          options: ["Open", "In Review", "Resolved"],
        }}
        onRowClick={setSel}
        columns={[
          {
            key: "subject",
            label: "Subject",
            render: (c) => <b>{c.subject}</b>,
          },
          { key: "from", label: "From" },
          {
            key: "bookingId",
            label: "Booking",
            render: (c) => c.bookingId || "-",
          },
          {
            key: "createdAt",
            label: "Date",
            render: (c) => fmtDate(c.createdAt),
          },
          {
            key: "status",
            label: "Status",
            render: (c) => <StatusBadge status={c.status} />,
          },
        ]}
        empty="No complaints"
      />
      <Modal
        open={!!sel}
        onClose={() => setSel(null)}
        title={sel?.subject || ""}
        footer={
          sel && (
            <>
              {["Open", "In Review", "Resolved"].map((s) => (
                <Button
                  key={s}
                  size="sm"
                  variant={sel.status === s ? "primary" : "outline"}
                  onClick={() => set(sel, s.replace(" ", "_"))}
                >
                  {s}
                </Button>
              ))}
            </>
          )
        }
      >
        {sel && (
          <div className="grid gap-2 text-sm">
            <p>
              <b>From:</b> {sel.from}
            </p>
            <p>
              <b>Booking:</b> {sel.bookingId || "-"}
            </p>
            <p className="rounded-xl bg-mint p-3">{sel.message}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}

function ContactMessages() {
  const { getAllMessages } = useApp();
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [sel, setSel] = useState(null);

  const refresh = () =>
    getAllMessages()
      .then((m) => { setMessages(m); setLoadError(false); })
      .catch(() => setLoadError(true));

  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton />;
  if (loadError) {
    return (
      <EmptyState
        title="Couldn't load messages"
        text="Something went wrong talking to the server. Please try again."
        action={<Button onClick={() => { setLoading(true); refresh().finally(() => setLoading(false)); }}>Retry</Button>}
      />
    );
  }

  return (
    <div>
      <Title sub="Messages sent through the public Contact page.">Contact messages</Title>
      <DataTable
        rows={messages}
        searchKeys={["name", "email", "message"]}
        onRowClick={setSel}
        columns={[
          { key: "name", label: "Name", render: (m) => <b>{m.name}</b> },
          { key: "email", label: "Email" },
          {
            key: "message",
            label: "Message",
            render: (m) => (m.message.length > 60 ? `${m.message.slice(0, 60)}...` : m.message),
          },
          { key: "createdAt", label: "Date", render: (m) => fmtDate(m.createdAt) },
        ]}
        empty="No messages yet"
      />
      <Modal
        open={!!sel}
        onClose={() => setSel(null)}
        title={sel ? `Message from ${sel.name}` : ""}
        footer={
          sel && (
            <a
              className="btn btn-primary btn-sm"
              href={`mailto:${sel.email}?subject=${encodeURIComponent("Re: your message to KaamConnect")}`}
            >
              Reply by email
            </a>
          )
        }
      >
        {sel && (
          <div className="grid gap-2 text-sm">
            <p>
              <b>Email:</b> {sel.email}
            </p>
            <p>
              <b>Sent:</b> {fmtDate(sel.createdAt)}
            </p>
            <p className="whitespace-pre-wrap rounded-xl bg-mint p-3">{sel.message}</p>
          </div>
        )}
      </Modal>
    </div>
  );
}

function Damage() {
  const { getDamagedItems, updateItem } = useApp();
  const { toast } = useUI();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const refresh = () =>
    getDamagedItems()
      .then((i) => { setItems(i); setLoadError(false); })
      .catch(() => setLoadError(true));
  useEffect(() => {
    refresh().finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton />;
  if (loadError) {
    return (
      <EmptyState
        title="Couldn't load damage reports"
        text="Something went wrong talking to the server. Please try again."
        action={<Button onClick={() => { setLoading(true); refresh().finally(() => setLoading(false)); }}>Retry</Button>}
      />
    );
  }

  const rows = items.map((i) => ({
    ...i,
    dstatus: (i.damageStatus || "Reported").replace("_", " "),
  }));
  const setStatus = async (i, s) => {
    try {
      await updateItem(i.id, { damageStatus: s.replace(" ", "_") });
      toast.success("Damage status updated.");
      refresh();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update damage status.");
    }
  };
  return (
    <div>
      <Title sub="Items reported as damaged, with the photos that were uploaded.">
        Damage reports
      </Title>
      {rows.length === 0 ? (
        <EmptyState
          title="No damage reports"
          text="Good news. Reports will show up here."
        />
      ) : (
        <DataTable
          rows={rows}
          searchKeys={["id", "name"]}
          filter={{
            key: "dstatus",
            label: "All statuses",
            options: ["Reported", "Under Review", "Resolved", "Rejected"],
          }}
          columns={[
            {
              key: "id",
              label: "Item",
              render: (i) => (
                <span className="font-mono font-bold text-brand">{i.id}</span>
              ),
            },
            { key: "name", label: "Name" },
            {
              key: "note",
              label: "Report",
              render: (i) => (
                <span className="line-clamp-2 max-w-xs">{i.damageNote}</span>
              ),
            },
            {
              key: "photo",
              label: "Photos",
              render: (i) => (
                <div className="flex gap-1">
                  {[i.damageBefore, i.damageAfter].map((s, n) =>
                    s ? (
                      <img
                        key={n}
                        src={s}
                        alt={n ? "After" : "Before"}
                        className="h-10 w-10 rounded-lg object-cover"
                      />
                    ) : null,
                  )}
                  {!i.damageBefore && !i.damageAfter && (
                    <span className="text-xs text-muted">None</span>
                  )}
                </div>
              ),
            },
            {
              key: "dstatus",
              label: "Status",
              render: (i) => (
                <CustomSelect
                  className="min-h-[36px] w-auto py-1 text-sm"
                  aria-label="Damage status"
                  value={i.dstatus}
                  onChange={(v) => setStatus(i, v)}
                  options={["Reported", "Under Review", "Resolved", "Rejected"]}
                />
              ),
            },
          ]}
        />
      )}
    </div>
  );
}
function ServicesAdmin() {
  const { getAllServicesAdmin, getSettings, updateService, updateSettings } = useApp();
  const { toast } = useUI();
  const [services, setServices] = useState([]);
  const [s, setS] = useState({ platformFeePct: 8, perKm: 120 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const load = () =>
    Promise.all([getAllServicesAdmin(), getSettings()])
      .then(([sv, st]) => {
        setServices(sv);
        setS(st);
        setLoadError(false);
      })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  if (loading) return <Skeleton />;
  if (loadError) {
    return (
      <EmptyState
        title="Couldn't load services and pricing"
        text="Something went wrong talking to the server. Please try again."
        action={<Button onClick={() => { setLoading(true); load(); }}>Retry</Button>}
      />
    );
  }

  const onPriceBlur = async (x, e) => {
    const v = +e.target.value;
    if (v >= 0 && v !== x.price) {
      try {
        await updateService(x.id, { price: v });
        toast.success(`${x.name} price updated.`);
        setServices((prev) =>
          prev.map((p) => (p.id === x.id ? { ...p, price: v } : p)),
        );
      } catch (error) {
        toast.error(error.response?.data?.message || "Could not update price.");
      }
    }
  };
  const onActiveToggle = async (x, v) => {
    try {
      await updateService(x.id, { active: v });
      setServices((prev) =>
        prev.map((p) => (p.id === x.id ? { ...p, active: v } : p)),
      );
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update service.");
    }
  };
  const saveSettings = async () => {
    if (!(s.platformFeePct >= 0 && s.platformFeePct <= 40) || !(s.perKm >= 0))
      return toast.error("Fee must be 0 to 40 and per-km must be 0 or more.");
    try {
      await updateSettings({
        platformFeePct: +s.platformFeePct,
        perKm: +s.perKm,
      });
      toast.success("Pricing settings saved.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not save settings.");
    }
  };
  return (
    <div className="grid gap-6">
      <Title sub="Edit service prices and the platform fee. Changes apply to new estimates.">
        Services &amp; pricing
      </Title>
      <div className="grid gap-3">
        {services.map((x) => (
          <Card key={x.id} className="flex flex-wrap items-center gap-4">
            <div className="min-w-[160px] flex-1">
              <p className="font-extrabold">{x.name}</p>
              <p className="text-xs text-muted">{x.desc}</p>
            </div>
            <label className="flex items-center gap-2 text-sm font-bold">
              Rs.{" "}
              <Input
                aria-label={`${x.name} price`}
                className="w-28"
                type="number"
                min="0"
                defaultValue={x.price}
                onBlur={(e) => onPriceBlur(x, e)}
              />
            </label>
            <label className="flex items-center gap-2 text-sm font-bold">
              Active{" "}
              <Switch
                label={`${x.name} active`}
                checked={x.active}
                onChange={(v) => onActiveToggle(x, v)}
              />
            </label>
          </Card>
        ))}
      </div>
      <Card className="grid gap-4 sm:grid-cols-3">
        <Field
          label="Platform fee (%)"
          hint="Final commission is not decided yet"
        >
          <Input
            type="number"
            min="0"
            max="40"
            value={s.platformFeePct}
            onChange={(e) => setS({ ...s, platformFeePct: e.target.value })}
          />
        </Field>
        <Field label="Transport rate per km (Rs.)">
          <Input
            type="number"
            min="0"
            value={s.perKm}
            onChange={(e) => setS({ ...s, perKm: e.target.value })}
          />
        </Field>
        <div className="flex items-end">
          <Button onClick={saveSettings}>Save settings</Button>
        </div>
      </Card>
    </div>
  );
}

function Notify() {
  const { broadcast } = useApp();
  const { toast } = useUI();
  const [f, setF] = useState({ role: "all", title: "", body: "" });
  const [e, setE] = useState({});
  const [busy, setBusy] = useState(false);
  const send = async (ev) => {
    ev.preventDefault();
    const x = {};
    if (f.title.trim().length < 3) x.title = "Enter a title.";
    if (f.body.trim().length < 5) x.body = "Write a short message.";
    setE(x);
    if (Object.keys(x).length) return;
    setBusy(true);
    try {
      await broadcast(f.role, f.title.trim(), f.body.trim());
      setF({ ...f, title: "", body: "" });
      toast.success("Notification sent.");
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not send notification.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto max-w-xl">
      <Title sub="Send an announcement to a group of users.">Send notice</Title>
      <Card>
        <form onSubmit={send} className="grid gap-4" noValidate>
          <Field label="Audience">
            <CustomSelect
              value={f.role}
              onChange={(v) => setF({ ...f, role: v })}
              options={[
                { value: "all", label: "Everyone" },
                { value: "customer", label: "Customers" },
                { value: "worker", label: "Crew members" },
                { value: "driver", label: "Drivers" },
              ]}
            />
          </Field>
          <Field label="Title" error={e.title}>
            <Input
              value={f.title}
              onChange={(x) => setF({ ...f, title: x.target.value })}
            />
          </Field>
          <Field label="Message" error={e.body}>
            <Textarea
              value={f.body}
              onChange={(x) => setF({ ...f, body: x.target.value })}
            />
          </Field>
          <Button type="submit" disabled={busy}>{busy ? "Sending..." : "Send notification"}</Button>
        </form>
      </Card>
    </div>
  );
}

export default function Admin() {
  const { tab = "overview" } = useParams();
  if (!TABS.includes(tab)) return <Navigate to="/admin/overview" replace />;
  return {
    overview: <Overview />,
    verification: <Verification />,
    customers: <People role="customer" />,
    workers: <People role="worker" />,
    drivers: <People role="driver" />,
    bookings: <Bookings />,
    complaints: <Complaints />,
    messages: <ContactMessages />,
    damage: <Damage />,
    services: <ServicesAdmin />,
    notify: <Notify />,
  }[tab];
}
