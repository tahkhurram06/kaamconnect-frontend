import { VEHICLES } from './pricing.js';

// Rule-based planning assistant. It is a simulation, not a real AI model.
export const CATEGORIES = ['Furniture', 'Appliances', 'Electronics', 'Kitchen', 'Bedding & Clothes', 'Books & Decor', 'Other'];
export const CATALOG = [
  { name: 'Sofa set (3-seater)', category: 'Furniture', units: 4, boxes: 0, fragile: false },
  { name: 'Double bed', category: 'Furniture', units: 4, boxes: 0, fragile: false },
  { name: 'Mattress', category: 'Bedding & Clothes', units: 2, boxes: 0, fragile: false },
  { name: 'Wardrobe', category: 'Furniture', units: 4, boxes: 3, fragile: false },
  { name: 'Dining table with chairs', category: 'Furniture', units: 4, boxes: 0, fragile: false },
  { name: 'Side table', category: 'Furniture', units: 1, boxes: 0, fragile: false },
  { name: 'Refrigerator', category: 'Appliances', units: 3, boxes: 0, fragile: false },
  { name: 'Washing machine', category: 'Appliances', units: 2, boxes: 0, fragile: false },
  { name: 'Microwave oven', category: 'Appliances', units: 1, boxes: 1, fragile: true },
  { name: 'LED TV', category: 'Electronics', units: 1, boxes: 1, fragile: true },
  { name: 'Computer / laptop set', category: 'Electronics', units: 1, boxes: 1, fragile: true },
  { name: 'Kitchen utensils', category: 'Kitchen', units: 1, boxes: 3, fragile: true },
  { name: 'Crockery and glassware', category: 'Kitchen', units: 1, boxes: 2, fragile: true },
  { name: 'Clothes (per wardrobe)', category: 'Bedding & Clothes', units: 1, boxes: 4, fragile: false },
  { name: 'Books', category: 'Books & Decor', units: 1, boxes: 3, fragile: false },
  { name: 'Mirror / wall decor', category: 'Books & Decor', units: 1, boxes: 1, fragile: true },
];

export function plan(items = []) {
  const sum = (fn) => items.reduce((a, i) => a + fn(i), 0);
  const units = sum((i) => i.qty * (i.units || 1));
  const boxes = Math.ceil(sum((i) => i.qty * (i.boxes || 0)) * 1.1);
  const fragile = sum((i) => (i.fragile ? i.qty : 0));
  const count = sum((i) => i.qty);
  const vehicle = VEHICLES.find((v) => units <= v.maxUnits) || VEHICLES[VEHICLES.length - 1];
  const has = (re) => items.some((i) => re.test(i.name.toLowerCase()));
  const checklist = [
    'Confirm moving date, time and both addresses',
    'Arrange parking and lift access at both locations',
    'Keep valuables, documents and jewellery with you',
    'Take photos of furniture and electronics before packing',
    'Label every box with its room and QR tag',
  ];
  if (has(/fridge|refrigerator/)) checklist.push('Empty and defrost the fridge 24 hours before moving');
  if (has(/washing/)) checklist.push('Drain the washing machine and secure the drum');
  if (has(/tv|computer|laptop/)) checklist.push('Wrap screens in blankets or original padding');
  if (has(/wardrobe/)) checklist.push('Empty wardrobes or remove loose shelves');
  if (has(/bed|mattress/)) checklist.push('Dismantle beds and wrap mattresses');
  if (fragile > 0) checklist.push(`Mark ${fragile} fragile item(s) and use bubble wrap`);
  if (boxes > 0) checklist.push(`Arrange about ${boxes} boxes and packing tape`);
  return { units, boxes, fragile, count, vehicle, checklist };
}
