import { useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { AlertTriangle } from 'lucide-react';

const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
if (TOKEN) mapboxgl.accessToken = TOKEN;

async function geocode(address) {
  const r = await fetch(
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(address)}.json?access_token=${TOKEN}&country=pk&limit=1`,
  );
  if (!r.ok) throw new Error('geocode failed');
  const j = await r.json();
  const f = j.features?.[0];
  return f ? { lat: f.center[1], lng: f.center[0] } : null;
}

function makeMarker(color) {
  return new mapboxgl.Marker({ color });
}

// Shows pickup/dropoff pins (geocoded client-side, since bookings only store
// the address text) plus a live driver marker that moves as driverLocation
// updates come in from the booking's own polling in BookingDetails.
export default function LiveTrackingMap({ pickup, dropoff, driverLocation }) {
  const mapElRef = useRef(null);
  const mapRef = useRef(null);
  const pickupMarkerRef = useRef(null);
  const dropMarkerRef = useRef(null);
  const driverMarkerRef = useRef(null);
  const [failed, setFailed] = useState(!TOKEN);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!TOKEN) return;
    const dark = document.documentElement.classList.contains('dark');
    let map;
    try {
      map = new mapboxgl.Map({
        container: mapElRef.current,
        style: dark ? 'mapbox://styles/mapbox/dark-v11' : 'mapbox://styles/mapbox/streets-v12',
        center: [67.0011, 24.8607],
        zoom: 11,
        attributionControl: false,
      });
    } catch {
      setFailed(true);
      return;
    }
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'bottom-right');
    map.addControl(new mapboxgl.AttributionControl({ compact: true }));
    map.on('error', () => setFailed(true));
    map.on('load', () => setReady(true));
    mapRef.current = map;
    return () => map.remove();
  }, []);

  useEffect(() => {
    if (!ready || failed) return;
    const map = mapRef.current;
    let cancelled = false;

    (async () => {
      const [p, d] = await Promise.all([geocode(pickup), geocode(dropoff)]).catch(() => [null, null]);
      if (cancelled || !map) return;

      const bounds = new mapboxgl.LngLatBounds();
      if (p) {
        pickupMarkerRef.current?.remove();
        pickupMarkerRef.current = makeMarker('#0B5D4B').setLngLat([p.lng, p.lat]).addTo(map);
        bounds.extend([p.lng, p.lat]);
      }
      if (d) {
        dropMarkerRef.current?.remove();
        dropMarkerRef.current = makeMarker('#C9A227').setLngLat([d.lng, d.lat]).addTo(map);
        bounds.extend([d.lng, d.lat]);
      }
      if (!bounds.isEmpty()) {
        map.fitBounds(bounds, { padding: 60, maxZoom: 14, duration: 0 });
      }
    })();

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, failed, pickup, dropoff]);

  useEffect(() => {
    if (!ready || failed) return;
    const map = mapRef.current;
    if (!map) return;

    if (!driverLocation) {
      driverMarkerRef.current?.remove();
      driverMarkerRef.current = null;
      return;
    }

    const { lat, lng } = driverLocation;
    if (driverMarkerRef.current) {
      driverMarkerRef.current.setLngLat([lng, lat]);
    } else {
      const el = document.createElement('div');
      el.style.fontSize = '22px';
      el.style.lineHeight = '1';
      el.textContent = '🚚';
      driverMarkerRef.current = new mapboxgl.Marker({ element: el, anchor: 'center' })
        .setLngLat([lng, lat])
        .addTo(map);
    }
  }, [ready, failed, driverLocation]);

  if (failed) {
    return (
      <div className="flex h-56 items-center justify-center gap-2 rounded-2xl bg-mint text-sm text-muted">
        <AlertTriangle size={16} /> Map unavailable right now.
      </div>
    );
  }

  return <div ref={mapElRef} className="h-56 w-full overflow-hidden rounded-2xl sm:h-72" />;
}
