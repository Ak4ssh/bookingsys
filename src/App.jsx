import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  STORAGE_KEY,
  TABLES,
  TIME_SLOTS,
  formatIsoDate,
  isTableEligible,
  seedBookedIds
} from './data/tables';
import FloorPlan from './components/FloorPlan';
import ReservationDossier from './components/ReservationDossier';
import ConfirmDialog from './components/ConfirmDialog';
import ReservationsDialog from './components/ReservationsDialog';

function loadBookings() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveBookings(bookings) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
  } catch {
  }
}

function getSystemScheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getStoredScheme() {
  try {
    const val = localStorage.getItem('color-scheme');
    return val === 'light' || val === 'dark' ? val : null;
  } catch {
    return null;
  }
}

function applySchemeMeta(scheme) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) meta.content = scheme ?? 'light dark';
}

export default function App() {
  const today = useMemo(() => new Date(), []);
  const minDate = useMemo(() => formatIsoDate(today), [today]);
  const maxDate = useMemo(() => {
    const d = new Date(today);
    d.setDate(d.getDate() + 45);
    return formatIsoDate(d);
  }, [today]);

  const [date, setDate] = useState(minDate);
  const [time, setTime] = useState('19:00');
  const [party, setParty] = useState(2);
  const [zone, setZone] = useState('all');
  const [selectedTableId, setSelectedTableId] = useState(null);
  const [bookings, setBookings] = useState(loadBookings);
  const [confirmedBooking, setConfirmedBooking] = useState(null);
  const [ledgerOpen, setLedgerOpen] = useState(false);
  const [storedScheme, setStoredScheme] = useState(getStoredScheme);

  useEffect(() => {
    applySchemeMeta(storedScheme);
    const onStorage = (e) => {
      if (e.key === 'color-scheme') {
        const next = e.newValue === 'light' || e.newValue === 'dark' ? e.newValue : null;
        setStoredScheme(next);
        applySchemeMeta(next);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [storedScheme]);

  const handleToggleTheme = () => {
    const system = getSystemScheme();
    const rendered = storedScheme ?? system;
    const target = rendered === 'dark' ? 'light' : 'dark';
    const next = target === system ? null : target;
    try {
      if (next) localStorage.setItem('color-scheme', next);
      else localStorage.removeItem('color-scheme');
    } catch {
    }
    setStoredScheme(next);
    applySchemeMeta(next);
  };

  const reservedIds = useMemo(() => {
    const seeded = seedBookedIds(date, time);
    bookings.forEach((b) => {
      if (b.date === date && b.time === time) {
        seeded.add(b.tableId);
      }
    });
    return seeded;
  }, [date, time, bookings]);

  const activeTable = useMemo(() => {
    if (!selectedTableId) return null;
    const found = TABLES.find((t) => t.id === selectedTableId);
    if (!found || reservedIds.has(found.id) || !isTableEligible(found, party)) {
      return null;
    }
    return found;
  }, [selectedTableId, reservedIds, party]);

  const handleDateChange = (nextDate) => {
    setDate(nextDate || minDate);
  };

  const handleTimeChange = (nextTime) => {
    setTime(nextTime);
  };

  const handlePartyChange = (delta) => {
    setParty((prev) => Math.min(8, Math.max(1, prev + delta)));
  };

  const handleCreateBooking = (guestDetails) => {
    if (!activeTable) return;
    const ref = `VRV-${Math.floor(1000 + Math.random() * 9000)}`;
    const nextBooking = {
      ref,
      tableId: activeTable.id,
      date,
      time,
      party,
      ...guestDetails
    };
    const updated = [nextBooking, ...bookings];
    setBookings(updated);
    saveBookings(updated);
    setSelectedTableId(null);
    setConfirmedBooking(nextBooking);
  };

  const handleCancelBooking = (ref) => {
    const updated = bookings.filter((b) => b.ref !== ref);
    setBookings(updated);
    saveBookings(updated);
  };

  const handleCloseConfirm = useCallback(() => setConfirmedBooking(null), []);
  const handleCloseLedger = useCallback(() => setLedgerOpen(false), []);

  return (
    <>
      <header className="site-header">
        <div className="header-inner">
          <div className="brand">
            <span className="brand-mark">VERVEINE</span>
            <span className="brand-sub">14 Rue Saint-Roch · Evening Service 17:30 – 23:00</span>
          </div>
          <div className="header-actions">
            <button
              type="button"
              className="theme-toggle"
              onClick={handleToggleTheme}
              aria-label="Toggle color scheme"
            >
              <span className="theme-icon-light" aria-hidden="true">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
                </svg>
              </span>
              <span className="theme-icon-dark" aria-hidden="true">
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="4" />
                  <path d="M12 2v2" />
                  <path d="M12 20v2" />
                  <path d="m4.93 4.93 1.41 1.41" />
                  <path d="m17.66 17.66 1.41 1.41" />
                  <path d="M2 12h2" />
                  <path d="M20 12h2" />
                  <path d="m6.34 17.66-1.41 1.41" />
                  <path d="m19.07 4.93-1.41 1.41" />
                </svg>
              </span>
            </button>
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setLedgerOpen(true)}
            >
              <span>Reservations</span>
              {bookings.length > 0 && <span className="badge">{bookings.length}</span>}
            </button>
          </div>
        </div>
      </header>

      <main className="workspace">
        <section className="controls-bar" aria-label="Reservation filters">
          <div className="control-group">
            <label htmlFor="booking-date" className="control-label">Date</label>
            <input
              type="date"
              id="booking-date"
              className="control-input"
              min={minDate}
              max={maxDate}
              value={date}
              onChange={(e) => handleDateChange(e.target.value)}
              required
            />
          </div>

          <div className="control-group control-group-times">
            <span className="control-label" id="time-label">Seating</span>
            <div className="time-slots" role="radiogroup" aria-labelledby="time-label">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  className="time-slot-btn"
                  role="radio"
                  aria-checked={time === slot}
                  onClick={() => handleTimeChange(slot)}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div className="control-group">
            <span className="control-label" id="party-label">Guests</span>
            <div className="stepper" role="group" aria-labelledby="party-label">
              <button
                type="button"
                className="stepper-btn"
                aria-label="Decrease guests"
                disabled={party <= 1}
                onClick={() => handlePartyChange(-1)}
              >
                −
              </button>
              <span className="stepper-val" aria-live="polite">{party}</span>
              <button
                type="button"
                className="stepper-btn"
                aria-label="Increase guests"
                disabled={party >= 8}
                onClick={() => handlePartyChange(1)}
              >
                +
              </button>
            </div>
          </div>

          <div className="control-group">
            <label htmlFor="zone-filter" className="control-label">Room</label>
            <select
              id="zone-filter"
              className="control-input"
              value={zone}
              onChange={(e) => setZone(e.target.value)}
            >
              <option value="all">All Spaces</option>
              <option value="main">Main Dining Room</option>
              <option value="counter">Chef’s Counter</option>
              <option value="conservatory">The Conservatory</option>
            </select>
          </div>
        </section>

        <div className="booking-grid">
          <FloorPlan
            date={date}
            time={time}
            party={party}
            zone={zone}
            selectedTableId={activeTable?.id ?? null}
            reservedIds={reservedIds}
            onSelectTable={setSelectedTableId}
          />

          <ReservationDossier
            table={activeTable}
            date={date}
            time={time}
            party={party}
            onClearSelection={() => setSelectedTableId(null)}
            onSubmitBooking={handleCreateBooking}
          />
        </div>
      </main>

      <ConfirmDialog booking={confirmedBooking} onClose={handleCloseConfirm} />

      <ReservationsDialog
        open={ledgerOpen}
        bookings={bookings}
        onCancelBooking={handleCancelBooking}
        onClose={handleCloseLedger}
      />
    </>
  );
}
