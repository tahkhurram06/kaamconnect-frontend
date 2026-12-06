import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useApp } from "../../context/AppContext.jsx";
import { Button, DataTable, EmptyState, Skeleton } from "../../components/ui.jsx";
import { bookingColumns } from "./CustomerDashboard.jsx";
import useAutoRefresh from "../../hooks/useAutoRefresh.js";

export default function MyBookings() {
  const { getMyBookings } = useApp();
  const nav = useNavigate();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);

  const refreshBookings = async () => {
    const bookings = await getMyBookings();
    setRows(bookings);
    setLoadError(false);
  };

  const load = () =>
    refreshBookings()
      .catch(() => setLoadError(true))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  useAutoRefresh(refreshBookings);

  if (loading) return <Skeleton />;
  if (loadError) {
    return (
      <EmptyState
        title="Couldn't load your bookings"
        text="Something went wrong talking to the server. Please try again."
        action={<Button onClick={() => { setLoading(true); load(); }}>Retry</Button>}
      />
    );
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-extrabold">My bookings</h1>
        <Link to="/customer/book" className="btn btn-primary">
          New booking
        </Link>
      </div>
      {rows.length ? (
        <DataTable
          columns={bookingColumns}
          rows={rows}
          searchKeys={["id", "pickup", "dropoff"]}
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
      ) : (
        <EmptyState
          title="No bookings yet"
          text="Your bookings will be listed here."
        />
      )}
    </div>
  );
}
