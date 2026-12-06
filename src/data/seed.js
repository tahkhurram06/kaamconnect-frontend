import { pad } from '../utils/format.js';

// Default service catalogue. Prices are ESTIMATED starting rates; the admin edits them in Services & Pricing.
export const defaultServices = [
  { id: 'loading', name: 'Loading', price: 2500, active: true, desc: 'Careful loading of furniture, appliances and boxes onto the vehicle.' },
  { id: 'unloading', name: 'Unloading', price: 2500, active: true, desc: 'Unloading and placing items at your new home.' },
  { id: 'packing', name: 'Packing', price: 4000, active: true, desc: 'Professional packing with bubble wrap, boxes and labels.' },
  { id: 'unpacking', name: 'Unpacking', price: 3000, active: true, desc: 'Unpacking boxes and arranging items room by room.' },
  { id: 'labour', name: 'Labour', price: 1800, active: true, desc: 'Verified daily-wage crew members, charged per person.' },
  { id: 'transport', name: 'Transport', price: 4000, active: true, desc: 'Suzuki, Mazda, Shehzore or truck. Base fare plus per-km charge.' },
];
export const defaultSettings = { platformFeePct: 8, perKm: 120 };

// One QR-tagged item per unit in the booking inventory.
export function expandItems(b, stage = 0) {
  const out = [];
  let n = 1;
  b.inventory.forEach((l) => {
    for (let i = 0; i < l.qty; i++) out.push({ id: `${b.id}-${pad(n++)}`, bookingId: b.id, name: l.name, category: l.category, fragile: !!l.fragile, stage, damage: null });
  });
  return out.slice(0, 60);
}

// The live site starts completely empty: no sample users, bookings or reviews.
export function seedDb() {
  return {
    users: [], bookings: [], items: [], reviews: [], notifications: [], complaints: [], messages: [],
    services: defaultServices, settings: defaultSettings, nextBooking: 1001,
  };
}
