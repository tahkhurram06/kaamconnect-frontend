import { useState, useEffect } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Truck,
  XCircle,
} from "lucide-react";
import { useApp } from "../../context/AppContext.jsx";
import { useUI } from "../../context/UIContext.jsx";
import ExtraCharges from "../../components/ExtraCharges.jsx";
import ItemTracker from "../../components/ItemTracker.jsx";
import LiveTrackingMap from "../../components/LiveTrackingMap.jsx";
import { CustomSelect, DatePicker } from "../../components/Pickers.jsx";
import { VEHICLES } from "../../services/pricing.js";
import {
  Button,
  Card,
  EmptyState,
  Field,
  Modal,
  Skeleton,
  StatusBadge,
  Stars,
  Textarea,
  cx,
} from "../../components/ui.jsx";
import { TIME_SLOTS, fmtDate, fmtTime, isoDay, nowHM, pkr } from "../../utils/format.js";
import useAutoRefresh from "../../hooks/useAutoRefresh.js";

const FLOW = ["Pending", "Confirmed", "Assigned", "In Progress", "Completed"];
const FLOORS = ["Ground", "1st", "2nd", "3rd", "4th", "5th or higher"];
const floorLabel = (f) => FLOORS[f] ?? `${f}`;
const serviceLabel = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
const PAYMENT_METHODS = [
  { value: "Cash", label: "Cash" },
  { value: "JazzCash", label: "JazzCash" },
  { value: "Easypaisa", label: "Easypaisa" },
  { value: "BankTransfer", label: "Bank transfer" },
];
const paymentMethodLabel = (v) => PAYMENT_METHODS.find((m) => m.value === v)?.label || v;

export default function BookingDetails() {
  const { id } = useParams();
  const { user, setBookingStatus, addReview, addTransport, getBookingById, markBookingPaid, rescheduleBooking } = useApp();
  const { toast, confirm } = useUI();
  const nav = useNavigate();
  const [rate, setRate] = useState({ stars: 5, comment: "" });
  const [b, setB] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [vehicle, setVehicle] = useState("");
  const [addingTransport, setAddingTransport] = useState(false);
  const [payMethod, setPayMethod] = useState("");
  const [moving, setMoving] = useState(null);

  const load = async (initial = false) => {
    try {
      const booking = await getBookingById(id);

      setB(booking);
      setLoadError(null);
    } catch (error) {
      // Only show an error state on the initial request; a background
      // auto-refresh failure keeps whatever was last loaded on screen.
      if (initial) {
        const status = error.response?.status;
        setLoadError(status === 404 ? "not_found" : status === 403 ? "forbidden" : "network");
      }
    } finally {
      if (initial) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    load(true);
  }, [id]);

  useAutoRefresh(() => load(false));

  if (loading) return <Skeleton />;
  if (loadError || !b) {
    const copy = {
      not_found: ["Booking not found", "This booking does not exist or was removed."],
      forbidden: ["You can't view this booking", "This booking belongs to someone else."],
      network: ["Couldn't load this booking", "Something went wrong talking to the server. Please try again."],
    }[loadError || "not_found"];
    return (
      <EmptyState
        title={copy[0]}
        text={copy[1]}
        action={
          loadError === "network" ? (
            <Button onClick={() => { setLoading(true); load(true); }}>Retry</Button>
          ) : (
            <Link to="/" className="btn btn-primary">
              Go home
            </Link>
          )
        }
      />
    );
  }

  const isCustomer = b.customerId === user.id;
  const cust = b.customer;
  const workers = b.workers.map((w) => w.worker);
  const driver = b.driver;
  const needsDriver = (b.servicesIds || []).includes("transport");
  const activeJob = !["Completed", "Cancelled"].includes(b.status);
  const items = b.items || [];
  const idx = FLOW.indexOf(b.status);
  const cancellable = ["Pending", "Confirmed", "Assigned"].includes(b.status);

  const cancel = async () => {
    if (
      await confirm({
        title: "Cancel this booking?",
        message:
          isCustomer && b.status === "Assigned"
            ? `${b.id} will be cancelled. Your driver and crew have already accepted this job and will be notified. This cannot be undone.`
            : `${b.id} will be cancelled. This cannot be undone.`,
        danger: true,
        confirmLabel: "Cancel booking",
      })
    ) {
      setBusy(true);
      try {
        await setBookingStatus(b.id, "Cancelled");
        toast.info("Booking cancelled.");
        load();
      } catch (error) {
        toast.error(error.response?.data?.message || "Could not cancel this booking.");
      } finally {
        setBusy(false);
      }
    }
  };

  const openReschedule = () => setMoving({ date: String(b.date).slice(0, 10), time: b.time || "" });
  const unchanged = moving && moving.date === String(b.date).slice(0, 10) && moving.time === (b.time || "");
  const saveReschedule = async () => {
    if (!moving.date || !moving.time) return toast.error("Pick a new date and time.");
    if (moving.date < isoDay(0)) return toast.error("The date cannot be in the past.");
    if (moving.date === isoDay(0) && moving.time <= nowHM()) return toast.error("Pick a time later than now.");
    setBusy(true);
    try {
      await rescheduleBooking(b.id, moving.date, moving.time);
      toast.success("Booking rescheduled.");
      setMoving(null);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not reschedule this booking.");
    } finally {
      setBusy(false);
    }
  };

  const isCollector = (driver && driver.id === user.id) || workers.some((w) => w.id === user.id);
  const canMarkPaid =
    b.status === "Completed" &&
    b.paymentStatus !== "Paid" &&
    (isCollector || user.role === "admin");

  const markPaid = async () => {
    if (!payMethod) return toast.error("Choose how the customer paid.");
    setBusy(true);
    try {
      await markBookingPaid(b.id, payMethod);
      toast.success("Payment recorded.");
      setPayMethod("");
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not record payment.");
    } finally {
      setBusy(false);
    }
  };

  const reviewees = [...workers, ...(driver ? [driver] : [])];
  const rated = (b.reviews || [])
    .filter((r) => r.fromId === user.id)
    .map((r) => r.toId);

  const submitReview = async (toId) => {
    if (rate.comment.trim().length < 5)
      return toast.error("Write at least 5 characters in your review.");
    setBusy(true);
    try {
      await addReview({ bookingId: b.id, toId, ...rate });
      setRate({ stars: 5, comment: "" });
      toast.success("Thanks for your review!");
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not submit your review.");
    } finally {
      setBusy(false);
    }
  };

  // Admins only confirm new bookings and can cancel when something goes
  // wrong; Assigned/In Progress/Completed should only ever follow from an
  // actual team assignment and the driver/crew doing the work, not a button.
  const nextAdmin = b.status === "Pending" ? "Confirmed" : null;

  const markNext = async () => {
    setBusy(true);
    try {
      await setBookingStatus(b.id, nextAdmin);
      toast.success(`Status changed to ${nextAdmin}.`);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not update this booking.");
    } finally {
      setBusy(false);
    }
  };

  const doAddTransport = async () => {
    if (!vehicle) return toast.error("Choose a vehicle first.");
    setAddingTransport(true);
    try {
      await addTransport(b.id, vehicle);
      toast.success("Transport added. We'll match a driver shortly.");
      setVehicle("");
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || "Could not add transport.");
    } finally {
      setAddingTransport(false);
    }
  };

  return (
    <div className="grid gap-6">
      <button
        onClick={() => nav(-1)}
        className="inline-flex items-center gap-1 text-sm font-bold text-brand"
      >
        <ArrowLeft size={16} /> Back
      </button>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold">Booking {b.id}</h1>
          <p className="text-sm text-muted">
            {b.houseSize} · created {fmtDate(b.createdAt)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <StatusBadge status={b.status} />
          {isCustomer && cancellable && (
            <>
              <Button size="sm" variant="outline" icon={Calendar} disabled={busy} onClick={openReschedule}>
                Reschedule
              </Button>
              <Button size="sm" variant="outline" icon={XCircle} disabled={busy} onClick={cancel}>
                Cancel
              </Button>
            </>
          )}
          {user.role === "admin" && nextAdmin && (
            <Button size="sm" disabled={busy} onClick={markNext}>
              Mark {nextAdmin}
            </Button>
          )}
          {user.role === "admin" && activeJob && (
            <Button size="sm" variant="outline" icon={XCircle} disabled={busy} onClick={cancel}>
              Cancel
            </Button>
          )}
        </div>
      </div>

      {b.status === "Cancelled" ? (
        <Card className="bg-red-50 text-red-800 dark:bg-red-900/20 dark:text-red-300">
          This booking was cancelled.
        </Card>
      ) : (
        <Card>
          <ol
            className="grid grid-cols-5 gap-0.5 text-center text-[10px] font-bold leading-tight sm:gap-1 sm:text-xs"
            aria-label="Booking progress"
          >
            {FLOW.map((s, i) => (
              <li key={s} className="grid justify-items-center gap-1.5">
                <span
                  className={cx(
                    "grid h-7 w-7 shrink-0 place-items-center rounded-full sm:h-8 sm:w-8",
                    i < idx || b.status === "Completed"
                      ? "bg-brand text-white"
                      : i === idx
                        ? "anim-pulse bg-gold text-ink"
                        : "bg-line text-muted",
                  )}
                >
                  {i < idx || b.status === "Completed" ? (
                    <Check size={15} />
                  ) : (
                    i + 1
                  )}
                </span>
                <span className={cx("break-words px-0.5", i <= idx ? "text-ink" : "text-muted")}>
                  {s}
                </span>
              </li>
            ))}
          </ol>
        </Card>
      )}

      {b.status === "Completed" && (
        <Card className="anim-up flex flex-wrap items-center gap-3 bg-mint text-brand">
          <CheckCircle2 size={28} className="shrink-0" />
          <div>
            <p className="font-extrabold">
              {isCustomer
                ? "All done! Thanks for choosing KaamConnect."
                : `${b.id} is complete. Thanks for your work!`}
            </p>
            <p className="text-sm">
              {isCustomer &&
                (reviewees.filter((r) => !rated.includes(r.id)).length > 0
                  ? "Let your driver and crew know how it went below."
                  : "Thanks for rating your team.")}
            </p>
          </div>
        </Card>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="grid content-start gap-6 lg:col-span-2">
          <Card className="grid gap-3 text-sm">
            <p className="font-extrabold">Route and schedule</p>
            {b.status === "In Progress" ? (
              <LiveTrackingMap pickup={b.pickup} dropoff={b.dropoff} driverLocation={b.driverLocation} />
            ) : (
              <div className="relative h-8 border-b-2 border-dashed border-line">
                <Truck
                  size={26}
                  className="anim-drive absolute bottom-0 left-0 text-brand"
                  style={{ "--drive": "240px" }}
                />
              </div>
            )}
            <p className="flex gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0 text-brand" />
              <span>
                <b>Pickup:</b> {b.pickup} ({floorLabel(b.pickupFloor)} floor)
              </span>
            </p>
            <p className="flex gap-2">
              <MapPin size={16} className="mt-0.5 shrink-0 text-gold" />
              <span>
                <b>Destination:</b> {b.dropoff} ({floorLabel(b.dropFloor)} floor)
              </span>
            </p>
            <p className="flex flex-wrap items-center gap-2">
              <Calendar size={16} className="text-brand" /> {fmtDate(b.date)}{" "}
              <Clock size={16} className="ml-2 text-brand" /> {fmtTime(b.time)}{" "}
              · {b.distanceKm} km
            </p>
            <p>
              <b>Services:</b> {(b.servicesIds || []).map(serviceLabel).join(", ")}
              {b.femaleOnly ? " · female workers only" : ""}
            </p>
          </Card>
          <section>
            <h2 className="mb-3 text-lg font-extrabold">
              Items and QR tracking
            </h2>
            <ItemTracker items={items} role={user.role} />
          </section>
        </div>
        <div className="grid content-start gap-6">
          <Card>
            <p className="mb-2 font-extrabold">Price estimate</p>
            <ul className="divide-y divide-line text-sm">
              <li className="flex justify-between py-2 text-muted">
                <span>Subtotal</span>
                <b>{pkr(b.estimateSubtotal)}</b>
              </li>
              <li className="flex justify-between py-2 text-muted">
                <span>Platform fee</span>
                <b>{pkr(b.estimateFee)}</b>
              </li>
              <li className="flex justify-between py-2 text-base font-extrabold">
                <span>Total</span>
                <span className="text-brand">{pkr(b.estimateTotal)}</span>
              </li>
              {b.extraTotal > 0 && (
                <>
                  <li className="flex justify-between py-2 text-muted">
                    <span>Approved extra charges</span>
                    <b>{pkr(b.extraTotal)}</b>
                  </li>
                  <li className="flex justify-between py-2 text-base font-extrabold">
                    <span>Amount due</span>
                    <span className="text-brand">{pkr(b.amountDue)}</span>
                  </li>
                </>
              )}
            </ul>
            <p className="mt-1 text-xs text-muted">
              Estimate based on the details in this booking.
            </p>
          </Card>
          <ExtraCharges
            booking={b}
            canRequest={isCollector && ["Assigned", "In Progress"].includes(b.status) && b.paymentStatus !== "Paid"}
            onChanged={load}
          />
          <Card className="grid gap-2 text-sm">
            <p className="font-extrabold">Payment</p>
            {b.paymentStatus === "Paid" ? (
              <p className="flex items-center gap-2 text-brand">
                <CheckCircle2 size={15} className="shrink-0" />
                Paid via {paymentMethodLabel(b.paymentMethod)} · {fmtDate(b.paidAt)}
              </p>
            ) : b.status !== "Completed" ? (
              <p className="text-muted">
                Collected in person (cash, JazzCash or Easypaisa) once the job is done.
              </p>
            ) : canMarkPaid ? (
              <>
                <p className="text-muted">
                  Collect <b>{pkr(b.amountDue ?? b.estimateTotal)}</b>, then record how the customer paid.
                </p>
                <CustomSelect
                  value={payMethod}
                  onChange={setPayMethod}
                  placeholder="Payment method"
                  options={PAYMENT_METHODS}
                />
                <Button size="sm" disabled={busy} onClick={markPaid}>
                  Mark as paid
                </Button>
              </>
            ) : (
              <p className="flex items-center gap-2 text-muted">
                <Clock size={15} className="shrink-0" />
                Payment pending
              </p>
            )}
          </Card>
          <Card className="grid gap-2 text-sm">
            <p className="font-extrabold">Team</p>
            {activeJob && needsDriver && (
              <p className="flex items-center gap-2">
                {driver ? (
                  <CheckCircle2 size={15} className="shrink-0 text-brand" />
                ) : (
                  <Clock size={15} className="shrink-0 text-muted" />
                )}
                {driver ? "Driver accepted" : "Waiting for a driver to accept"}
              </p>
            )}
            {activeJob && b.workersNeeded > 0 && (
              <p className="flex items-center gap-2">
                {workers.length >= b.workersNeeded ? (
                  <CheckCircle2 size={15} className="shrink-0 text-brand" />
                ) : (
                  <Clock size={15} className="shrink-0 text-muted" />
                )}
                {workers.length} of {b.workersNeeded} crew member(s) accepted
              </p>
            )}
            {workers.length === 0 && !driver && !needsDriver && b.workersNeeded === 0 && (
              <p className="text-muted">No team needed for this booking.</p>
            )}
            {workers.map((w) => (
              <p key={w.id} className="flex items-center justify-between gap-2">
                <span>
                  <b>{w.name}</b> · crew member
                </span>
                <a
                  className="text-brand"
                  href={`tel:${w.phone}`}
                  aria-label={`Call ${w.name}`}
                >
                  <Phone size={15} />
                </a>
              </p>
            ))}
            {driver && (
              <p className="flex items-center justify-between gap-2">
                <span>
                  <b>{driver.name}</b> · driver{driver.vehicleType ? ` (${driver.vehicleType})` : ""}
                </span>
                <a
                  className="text-brand"
                  href={`tel:${driver.phone}`}
                  aria-label={`Call ${driver.name}`}
                >
                  <Phone size={15} />
                </a>
              </p>
            )}
            {user.role !== "customer" && cust && (
              <p className="mt-1 border-t border-line pt-2">
                <b>Customer:</b> {cust.name} · {cust.phone}
              </p>
            )}
          </Card>
          {isCustomer &&
            !needsDriver &&
            ["Pending", "Confirmed", "Assigned"].includes(b.status) && (
              <Card className="grid gap-3 text-sm">
                <p className="font-extrabold">Need a vehicle too?</p>
                <p className="text-muted">
                  Add transport to this booking and we'll match a driver, even
                  though you only booked crew members.
                </p>
                <CustomSelect
                  value={vehicle}
                  onChange={setVehicle}
                  placeholder="Choose a vehicle"
                  options={VEHICLES.map((v) => ({ value: v.id, label: v.name }))}
                />
                <Button disabled={!vehicle || addingTransport} onClick={doAddTransport}>
                  {addingTransport ? "Adding..." : "Add transport"}
                </Button>
              </Card>
            )}
          {isCustomer &&
            b.status === "Completed" &&
            reviewees.filter((r) => !rated.includes(r.id)).length > 0 && (
              <Card className="grid gap-3">
                <p className="font-extrabold">Rate your team</p>
                <Stars
                  value={rate.stars}
                  onChange={(s) => setRate({ ...rate, stars: s })}
                  size={26}
                />
                <Field label="Your review">
                  <Textarea
                    value={rate.comment}
                    onChange={(e) =>
                      setRate({ ...rate, comment: e.target.value })
                    }
                  />
                </Field>
                {reviewees
                  .filter((r) => !rated.includes(r.id))
                  .map((r) => (
                    <Button
                      key={r.id}
                      size="sm"
                      disabled={busy}
                      onClick={() => submitReview(r.id)}
                    >
                      Review {r.name.split(" ")[0]}
                    </Button>
                  ))}
              </Card>
            )}
        </div>
      </div>

      <Modal
        open={!!moving}
        onClose={() => setMoving(null)}
        title="Reschedule booking"
        popups
        footer={
          <>
            <Button variant="ghost" size="sm" onClick={() => setMoving(null)}>
              Keep current time
            </Button>
            <Button size="sm" disabled={busy || unchanged} onClick={saveReschedule}>
              {busy ? "Saving..." : "Save new time"}
            </Button>
          </>
        }
      >
        {moving && (
          <div className="grid gap-4">
            <p className="text-sm text-muted">
              Currently {fmtDate(b.date)} at {fmtTime(b.time)}.
              {b.status === "Assigned" &&
                " Your driver and crew have already accepted this job, so they will be told the new time."}
            </p>
            <Field label="New date">
              <DatePicker
                min={isoDay(0)}
                value={moving.date}
                onChange={(v) => setMoving({ ...moving, date: v })}
                placeholder="Pick a date"
              />
            </Field>
            <Field label="New start time">
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {TIME_SLOTS.map((t) => {
                  const past = moving.date === isoDay(0) && t <= nowHM();
                  const on = moving.time === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      disabled={past}
                      aria-pressed={on}
                      onClick={() => setMoving({ ...moving, time: t })}
                      className={cx(
                        "min-h-[40px] rounded-xl border-2 px-2 text-sm font-bold transition",
                        on ? "border-brand bg-mint text-brand" : "border-line bg-surface hover:border-brand/40",
                        past && "cursor-not-allowed opacity-40",
                      )}
                    >
                      {fmtTime(t)}
                    </button>
                  );
                })}
              </div>
            </Field>
          </div>
        )}
      </Modal>
    </div>
  );
}
