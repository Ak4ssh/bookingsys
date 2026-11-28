export const TIME_SLOTS = ['17:30', '18:15', '19:00', '19:45', '20:30', '21:15', '22:00'];

export const ZONE_LABELS = {
  counter: 'Chef’s Counter',
  main: 'Main Dining Room',
  conservatory: 'The Conservatory'
};

export const TABLES = [
  { id: 'C1', code: 'C1', zone: 'counter', shape: 'counter', min: 1, max: 2, x: 42, y: 84, w: 54, h: 48, note: 'Direct pass view of the wood-fired hearth and plating.' },
  { id: 'C2', code: 'C2', zone: 'counter', shape: 'counter', min: 1, max: 2, x: 124, y: 84, w: 54, h: 48, note: 'Center hearth counter seating with chef interaction.' },
  { id: 'C3', code: 'C3', zone: 'counter', shape: 'counter', min: 1, max: 2, x: 206, y: 84, w: 54, h: 48, note: 'Warm copper-lit counter beside the sauce station.' },
  { id: 'C4', code: 'C4', zone: 'counter', shape: 'counter', min: 1, max: 2, x: 288, y: 84, w: 54, h: 48, note: 'Corner counter seats near the pastry pass.' },
  { id: 'T1', code: 'T1', zone: 'main', shape: 'round', min: 1, max: 2, x: 44, y: 212, w: 66, h: 66, note: 'Intimate linen-draped two-top near the front gallery.' },
  { id: 'T2', code: 'T2', zone: 'main', shape: 'round', min: 2, max: 2, x: 152, y: 212, w: 66, h: 66, note: 'Centered dining room two-top under alabaster sconces.' },
  { id: 'T3', code: 'T3', zone: 'main', shape: 'rect', min: 2, max: 4, x: 266, y: 210, w: 112, h: 68, note: 'Spacious oak four-top overlooking the main room.' },
  { id: 'T4', code: 'T4', zone: 'main', shape: 'rect', min: 2, max: 4, x: 44, y: 318, w: 112, h: 68, note: 'Quiet walnut four-top adjacent to the cellar glass.' },
  { id: 'T5', code: 'T5', zone: 'main', shape: 'round', min: 2, max: 4, x: 196, y: 314, w: 76, h: 76, note: 'Round four-top suited for unhurried conversation.' },
  { id: 'B1', code: 'B1', zone: 'main', shape: 'booth', min: 4, max: 6, x: 300, y: 318, w: 120, h: 72, note: 'Curved mohair banquette alcove with acoustic privacy.' },
  { id: 'B2', code: 'B2', zone: 'main', shape: 'booth', min: 4, max: 6, x: 256, y: 422, w: 164, h: 74, note: 'Corner velvet banquette ideal for tasting menus.' },
  { id: 'V1', code: 'V1', zone: 'conservatory', shape: 'round', min: 1, max: 2, x: 522, y: 86, w: 72, h: 72, note: 'Glass-walled conservatory two-top beside olive trees.' },
  { id: 'V2', code: 'V2', zone: 'conservatory', shape: 'rect', min: 2, max: 4, x: 506, y: 214, w: 104, h: 92, note: 'Garden-facing table bathed in evening courtyard light.' },
  { id: 'V3', code: 'V3', zone: 'conservatory', shape: 'rect', min: 5, max: 8, x: 500, y: 356, w: 116, h: 132, note: 'Long conservatory table for celebratory gatherings.' }
];

export const STORAGE_KEY = 'verveine_reservations_v1';

export function formatIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatReadableDate(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export function seedBookedIds(dateStr, timeStr) {
  const seedInput = `${dateStr}-${timeStr}`;
  let hash = 0;
  for (let i = 0; i < seedInput.length; i += 1) {
    hash = (hash * 31 + seedInput.charCodeAt(i)) >>> 0;
  }
  const reserved = new Set();
  TABLES.forEach((table, idx) => {
    if (((hash >> (idx % 16)) & 3) === 0) {
      reserved.add(table.id);
    }
  });
  return reserved;
}

export function isTableEligible(table, party) {
  return party >= table.min && party <= table.max;
}
