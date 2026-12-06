import { useCallback, useEffect, useRef, useState } from 'react';
import mapboxgl from 'mapbox-gl';
import 'mapbox-gl/dist/mapbox-gl.css';
import { Search, X, Crosshair, MapPin, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from './ui.jsx';

const KARACHI = { lat: 24.8607, lng: 67.0011 };
const TOKEN = import.meta.env.VITE_MAPBOX_TOKEN;
if (TOKEN) mapboxgl.accessToken = TOKEN;

async function reverseGeocode(lat, lng) {
  const r = await fetch(
    `https://api.mapbox.com/geocoding/v5/mapbox.places/${lng},${lat}.json?access_token=${TOKEN}&country=pk`,
  );
  if (!r.ok) throw new Error('reverse geocode failed');
  const j = await r.json();
  return j.features?.[0]?.place_name || `${lat.toFixed(5)}, ${lng.toFixed(5)}`;
}

// Full-screen pin-drop location picker, in the style of ride-hailing apps:
// the map pans under a fixed center pin, and the address under it is
// reverse-geocoded live via the Mapbox Geocoding API.
export default function LocationPicker({ title = 'Pick a location', initial, onConfirm, onClose }) {
  const mapElRef = useRef(null);
  const mapRef = useRef(null);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [searching, setSearching] = useState(false);
  const [address, setAddress] = useState(initial?.address || '');
  const [coords, setCoords] = useState(initial?.coords || KARACHI);
  const [resolving, setResolving] = useState(false);
  const [moving, setMoving] = useState(false);
  const [loadFailed, setLoadFailed] = useState(!TOKEN);

  const resolve = useCallback(async (lat, lng) => {
    setCoords({ lat, lng });
    setResolving(true);
    try {
      setAddress(await reverseGeocode(lat, lng));
    } catch {
      setAddress(`${lat.toFixed(5)}, ${lng.toFixed(5)}`);
    } finally {
      setResolving(false);
    }
  }, []);

  useEffect(() => {
    if (!TOKEN) return;
    const dark = document.documentElement.classList.contains('dark');
    let map;
    try {
      map = new mapboxgl.Map({
        container: mapElRef.current,
        style: dark ? 'mapbox://styles/mapbox/dark-v11' : 'mapbox://styles/mapbox/streets-v12',
        center: [coords.lng, coords.lat],
        zoom: 15,
        attributionControl: false,
      });
    } catch {
      setLoadFailed(true);
      return;
    }
    map.addControl(new mapboxgl.NavigationControl({ showCompass: false }), 'bottom-right');
    map.addControl(new mapboxgl.AttributionControl({ compact: true }));
    map.on('error', () => setLoadFailed(true));
    map.on('dragstart', () => setMoving(true));
    map.on('moveend', () => {
      setMoving(false);
      const c = map.getCenter();
      resolve(c.lat, c.lng);
    });
    mapRef.current = map;
    if (!initial?.address) resolve(coords.lat, coords.lng);
    return () => map.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (query.trim().length < 3) {
      setSuggestions([]);
      return;
    }
    setSearching(true);
    const t = setTimeout(async () => {
      try {
        const r = await fetch(
          `https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(query)}.json?access_token=${TOKEN}&country=pk&autocomplete=true&limit=6&proximity=${coords.lng},${coords.lat}`,
        );
        const j = r.ok ? await r.json() : { features: [] };
        setSuggestions(j.features || []);
      } catch {
        setSuggestions([]);
      } finally {
        setSearching(false);
      }
    }, 450);
    return () => clearTimeout(t);
  }, [query]);

  const flyTo = (lat, lng, label) => {
    mapRef.current?.flyTo({ center: [lng, lat], zoom: 16 });
    setSuggestions([]);
    setQuery('');
    if (label) setAddress(label);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) return;
    navigator.geolocation.getCurrentPosition((pos) => flyTo(pos.coords.latitude, pos.coords.longitude));
  };

  if (loadFailed) {
    return (
      <div className="fixed inset-0 z-[70] grid place-items-center bg-paper p-6">
        <div className="grid max-w-sm gap-3 text-center">
          <AlertTriangle className="mx-auto text-gold" size={32} />
          <p className="font-extrabold">Map couldn't load</p>
          <p className="text-sm text-muted">
            {TOKEN
              ? "Something went wrong loading the map. Check your connection and try again."
              : 'No Mapbox access token is configured for this app.'}
          </p>
          <Button onClick={onClose}>Close</Button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[70] bg-paper">
      <div className="absolute inset-x-0 top-0 z-[1000] p-3">
        <div className="flex items-center gap-2 rounded-2xl bg-surface p-2 shadow-xl">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close map"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl hover:bg-mint"
          >
            <X size={18} />
          </button>
          <div className="relative flex-1">
            <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
            <input
              className="input pl-9"
              placeholder="Search for an area, street..."
              aria-label="Search for a location"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
        {(suggestions.length > 0 || searching) && (
          <ul className="mt-2 max-h-64 overflow-y-auto rounded-2xl bg-surface p-1 shadow-xl">
            {searching && <li className="px-3 py-2 text-sm text-muted">Searching...</li>}
            {suggestions.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => flyTo(s.center[1], s.center[0], s.place_name)}
                  className="flex w-full items-start gap-2 rounded-xl px-3 py-2 text-left text-sm hover:bg-mint"
                >
                  <MapPin size={15} className="mt-0.5 shrink-0 text-brand" />
                  <span>{s.place_name}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div ref={mapElRef} className="h-full w-full" />

      <div
        className="pointer-events-none absolute left-1/2 top-1/2 z-[1000] -translate-x-1/2 transition-transform duration-150"
        style={{ transform: `translate(-50%, ${moving ? -44 : -32}px)` }}
      >
        <MapPin size={36} className="text-brand drop-shadow-lg" fill="currentColor" />
      </div>
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-[999] h-2 w-2 -translate-x-1/2 rounded-full bg-deep/30 blur-[1px]" />

      <button
        type="button"
        onClick={useMyLocation}
        aria-label="Use my current location"
        className="absolute bottom-40 right-4 z-[1000] grid h-12 w-12 place-items-center rounded-full bg-surface shadow-xl hover:bg-mint sm:bottom-32"
      >
        <Crosshair size={20} className="text-brand" />
      </button>

      <div className="absolute inset-x-0 bottom-0 z-[1000] grid gap-3 rounded-t-3xl bg-surface p-4 shadow-[0_-6px_24px_rgba(0,0,0,.12)]">
        <p className="text-xs font-bold uppercase tracking-wide text-muted">{title}</p>
        <p className="flex items-start gap-2 text-sm font-semibold">
          <MapPin size={16} className="mt-0.5 shrink-0 text-brand" />
          {resolving ? (
            <span className="flex items-center gap-2 text-muted">
              <Loader2 size={14} className="animate-spin" /> Finding address...
            </span>
          ) : (
            address
          )}
        </p>
        <Button disabled={resolving || !address} onClick={() => onConfirm({ address, coords })}>
          Confirm this location
        </Button>
      </div>
    </div>
  );
}
