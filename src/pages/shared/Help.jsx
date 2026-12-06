import { useState, useEffect } from "react";
import { ChevronDown, LifeBuoy } from "lucide-react";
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
  StatusBadge,
  Textarea,
  cx,
} from "../../components/ui.jsx";
import { CustomSelect } from "../../components/Pickers.jsx";
import { fmtDate } from "../../utils/format.js";

const FAQ = [
  [
    "How do I book a move?",
    "Customers open New Booking and follow the 8 steps. You can save a draft and finish later.",
  ],
  [
    "How do I report a damaged item?",
    "Open the item in QR Inventory or Booking Details, then choose Report damage and add photos.",
  ],
  [
    "When do crew members get paid?",
    "Earnings shown in the app are estimates. Payout details are confirmed by our team.",
  ],
  [
    "I was not verified. What now?",
    "Open Verification, read the reason, fix the documents and submit again.",
  ],
  [
    "Can I cancel a booking?",
    "Yes, while it is Pending or Confirmed, from the Booking Details page.",
  ],
];

export default function Help() {
  const { user, addComplaint, getMyComplaints, getMyBookings } = useApp();
  const { toast } = useUI();
  const [open, setOpen] = useState(0);
  const [f, setF] = useState({ subject: "", bookingId: "", message: "" });
  const [e, setE] = useState({});
  const [mine, setMine] = useState([]);
  const [myBookings, setMyBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = () =>
    getMyComplaints()
      .then((c) => {
        setMine(c);
        setLoadError(false);
      })
      .catch(() => setLoadError(true));

  useEffect(() => {
    const bookingsPromise =
      user.role === "customer" ? getMyBookings().catch(() => []) : Promise.resolve([]);
    Promise.all([load(), bookingsPromise.then(setMyBookings)]).finally(() =>
      setLoading(false),
    );
  }, []);

  if (loading) return <Skeleton />;

  const submit = async (ev) => {
    ev.preventDefault();
    const x = {};
    if (f.subject.trim().length < 4) x.subject = "Enter a short subject.";
    if (f.message.trim().length < 10)
      x.message = "Describe the problem in at least 10 characters.";
    setE(x);
    if (Object.keys(x).length) return;
    setBusy(true);
    try {
      await addComplaint({
        subject: f.subject.trim(),
        bookingId: f.bookingId || null,
        message: f.message.trim(),
      });
      setF({ subject: "", bookingId: "", message: "" });
      toast.success("Ticket submitted. Our support team will review it.");
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not submit ticket.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-2xl font-extrabold">Help &amp; Support</h1>
        <p className="text-sm text-muted">
          Find answers or raise a complaint with our support team.
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="grid content-start gap-3">
          <h2 className="font-extrabold">Frequently asked questions</h2>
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
        <Card>
          <h2 className="mb-3 flex items-center gap-2 font-extrabold">
            <LifeBuoy className="text-brand" /> Raise a complaint
          </h2>
          <form onSubmit={submit} className="grid gap-4" noValidate>
            <Field label="Subject" error={e.subject}>
              <Input
                value={f.subject}
                onChange={(x) => setF({ ...f, subject: x.target.value })}
              />
            </Field>
            <Field label="Related booking (optional)">
              <CustomSelect
                value={f.bookingId}
                onChange={(v) => setF({ ...f, bookingId: v })}
                options={[
                  { value: "", label: "None" },
                  ...myBookings.map((b) => ({ value: b.id, label: b.id })),
                ]}
              />
            </Field>
            <Field label="Message" error={e.message}>
              <Textarea
                value={f.message}
                onChange={(x) => setF({ ...f, message: x.target.value })}
              />
            </Field>
            <Button type="submit" disabled={busy}>{busy ? "Submitting..." : "Submit ticket"}</Button>
          </form>
        </Card>
      </div>
      <section>
        <h2 className="mb-3 font-extrabold">My tickets</h2>
        {loadError ? (
          <EmptyState
            title="Couldn't load your tickets"
            text="Something went wrong talking to the server. Please try again."
            action={<Button onClick={load}>Retry</Button>}
          />
        ) : mine.length ? (
          <DataTable
            pageSize={5}
            rows={mine}
            columns={[
              { key: "subject", label: "Subject" },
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
                render: (c) => (
                  <StatusBadge status={c.status.replace("_", " ")} />
                ),
              },
            ]}
          />
        ) : (
          <EmptyState
            title="No tickets yet"
            text="Your complaints and their status will appear here."
          />
        )}
      </section>
    </div>
  );
}
