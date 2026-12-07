import { useEffect, useRef, useState } from "react";
import { useApp } from "../context/AppContext.jsx";

const MIN_INTERVAL_MS = 15000;

// While `bookingId` is set, watches the driver's GPS position and posts it
// to the backend at most once every MIN_INTERVAL_MS, so the customer's live
// tracking map can follow along without flooding the server on every tick.
export default function useDriverLocationBroadcast(bookingId) {
  const { updateDriverLocation } = useApp();
  const [error, setError] = useState(null);
  const lastSentAt = useRef(0);

  useEffect(() => {
    if (!bookingId) return;
    if (!("geolocation" in navigator)) {
      setError("Location isn't available on this device/browser.");
      return;
    }

    setError(null);
    const send = (lat, lng) => {
      lastSentAt.current = Date.now();
      updateDriverLocation(bookingId, lat, lng).catch(() => {});
    };

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (Date.now() - lastSentAt.current < MIN_INTERVAL_MS) return;
        send(pos.coords.latitude, pos.coords.longitude);
      },
      (err) => setError(err.message || "Could not read your location."),
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 },
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [bookingId, updateDriverLocation]);

  return { error };
}
