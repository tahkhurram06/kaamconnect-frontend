import { useState, useEffect } from "react";
import { Search } from "lucide-react";
import { useApp } from "../../context/AppContext.jsx";
import ItemTracker from "../../components/ItemTracker.jsx";
import { Button, EmptyState, Select, Skeleton } from "../../components/ui.jsx";

export default function QRPage() {
  const { getMyBookings } = useApp();
  const [mine, setMine] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [q, setQ] = useState("");
  const [bk, setBk] = useState("all");

  const load = () =>
    getMyBookings()
      .then((b) => { setMine(b); setLoadError(false); })
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  if (loading) return <Skeleton />;
  if (loadError) {
    return (
      <EmptyState
        title="Couldn't load your items"
        text="Something went wrong talking to the server. Please try again."
        action={<Button onClick={() => { setLoading(true); load(); }}>Retry</Button>}
      />
    );
  }

  const items = mine
    .flatMap((b) => b.items || [])
    .filter(
      (i) =>
        (bk === "all" || i.bookingId === bk) &&
        (!q || (i.id + " " + i.name).toLowerCase().includes(q.toLowerCase())),
    );

  return (
    <div className="grid gap-5">
      <div>
        <h1 className="text-2xl font-extrabold">QR item tracking</h1>
        <p className="text-sm text-muted">
          Every item has its own QR tag. Confirm each stage and report damage
          with photos.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        <div className="relative min-w-[220px] flex-1">
          <Search
            size={16}
            className="absolute left-3 top-3.5 text-muted"
            aria-hidden="true"
          />
          <input
            className="input pl-9"
            aria-label="Search by QR identifier"
            placeholder="Search by QR ID or name, e.g. KC-1001-04"
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
        </div>
        <Select
          className="w-auto"
          aria-label="Booking"
          value={bk}
          onChange={(e) => setBk(e.target.value)}
        >
          <option value="all">All bookings</option>
          {mine.map((b) => (
            <option key={b.id} value={b.id}>
              {b.id}
            </option>
          ))}
        </Select>
      </div>
      {items.length ? (
        <ItemTracker items={items} role="customer" />
      ) : (
        <EmptyState
          title="No matching items"
          text="Create a booking with an inventory to get QR-tagged items, or change your search."
        />
      )}
    </div>
  );
}
