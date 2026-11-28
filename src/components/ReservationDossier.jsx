import { useEffect, useRef } from 'react';
import { ZONE_LABELS, formatReadableDate } from '../data/tables';

export default function ReservationDossier({
  table,
  date,
  time,
  party,
  onClearSelection,
  onSubmitBooking
}) {
  const formRef = useRef(null);

  useEffect(() => {
    const form = formRef.current;
    if (!form) return;

    const linkError = (el, shown) => {
      const errorId = el.dataset.error;
      if (!errorId) return;
      const ids = (el.getAttribute('aria-describedby') || '').split(/\s+/).filter((id) => id && id !== errorId);
      if (shown) ids.push(errorId);
      if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
      else el.removeAttribute('aria-describedby');
    };

    const announcer = document.createElement('div');
    announcer.setAttribute('aria-live', 'polite');
    announcer.classList.add('visually-hidden');
    document.body.append(announcer);
    let announceTimer;
    let announcedField;

    const spokenText = (node) => {
      const copy = node.cloneNode(true);
      copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
      return copy.textContent.replace(/\s+/g, ' ').trim();
    };

    const announceError = (el) => {
      const error = document.getElementById(el.dataset.error);
      if (!error) return;
      const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
      clearTimeout(announceTimer);
      announcer.textContent = '';
      announcedField = el;
      announceTimer = setTimeout(() => {
        announcer.textContent = label + spokenText(error);
      }, 500);
    };

    const flagged = new WeakSet();
    const announced = new WeakSet();

    const syncAria = (el, announce = false) => {
      if (!el.matches?.('input, select, textarea')) return;
      const invalid = el.matches(':user-invalid') || el.classList.contains('user-invalid-fallback');
      if (invalid) {
        if (announce && !announced.has(el)) {
          announceError(el);
          announced.add(el);
        }
        el.setAttribute('aria-invalid', 'true');
        linkError(el, true);
        flagged.add(el);
      } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
        el.setAttribute('aria-invalid', 'false');
        linkError(el, false);
        flagged.delete(el);
        announced.delete(el);
        if (announcedField === el) {
          clearTimeout(announceTimer);
          announcer.textContent = '';
        }
      }
    };

    form.querySelectorAll('input, select, textarea').forEach((el) => syncAria(el));

    const onBlur = (e) => syncAria(e.target, true);
    const onInput = (e) => {
      if (e.target.hasAttribute('aria-invalid')) syncAria(e.target);
    };
    const onChange = (e) => syncAria(e.target, true);
    const onInvalid = (e) => {
      announced.add(e.target);
      syncAria(e.target);
    };
    const onReset = () => {
      setTimeout(() => {
        [...form.elements].forEach((el) => {
          el.classList.remove('user-invalid-fallback', 'user-valid-fallback');
          syncAria(el);
        });
      });
    };

    form.addEventListener('blur', onBlur, true);
    form.addEventListener('input', onInput);
    form.addEventListener('change', onChange, true);
    form.addEventListener('invalid', onInvalid, true);
    form.addEventListener('reset', onReset, true);

    return () => {
      clearTimeout(announceTimer);
      announcer.remove();
      form.removeEventListener('blur', onBlur, true);
      form.removeEventListener('input', onInput);
      form.removeEventListener('change', onChange, true);
      form.removeEventListener('invalid', onInvalid, true);
      form.removeEventListener('reset', onReset, true);
    };
  }, [table?.id]);

  const handleSubmit = (event) => {
    event.preventDefault();
    const form = formRef.current;
    if (!form.checkValidity()) {
      const firstInvalid = form.querySelector(':invalid');
      if (firstInvalid) {
        firstInvalid.classList.add('user-invalid-fallback');
        firstInvalid.focus();
        form.querySelectorAll('input, select, textarea').forEach((el) => {
          if (!el.validity.valid) el.classList.add('user-invalid-fallback');
        });
      }
      return;
    }

    const formData = new FormData(form);
    onSubmitBooking({
      guestName: String(formData.get('guestName')).trim(),
      guestEmail: String(formData.get('guestEmail')).trim(),
      guestPhone: String(formData.get('guestPhone')).trim(),
      occasion: String(formData.get('occasion')),
      notes: String(formData.get('notes')).trim()
    });
    form.reset();
  };

  if (!table) {
    return (
      <aside className="dossier-panel" aria-labelledby="dossier-heading">
        <div className="empty-dossier">
          <p className="eyebrow">Table Selection</p>
          <h2 id="dossier-heading" className="dossier-title">Choose your table</h2>
          <p className="dossier-copy">
            Select any available table on the floor plan to review its setting, sightlines, and complete your reservation.
          </p>
          <dl className="service-notes">
            <div>
              <dt>Dress Code</dt>
              <dd>Smart elegant</dd>
            </div>
            <div>
              <dt>Seating Duration</dt>
              <dd>2 hours for parties up to 4; 2.5 hours for larger tables</dd>
            </div>
            <div>
              <dt>Cancellation</dt>
              <dd>Complimentary up to 24 hours prior</dd>
            </div>
          </dl>
        </div>
      </aside>
    );
  }

  return (
    <aside className="dossier-panel" aria-labelledby="dossier-heading">
      <div className="active-dossier" key={table.id}>
        <div className="dossier-head">
          <div>
            <p className="eyebrow">{ZONE_LABELS[table.zone]}</p>
            <h2 id="dossier-heading" className="dossier-title">Table {table.code}</h2>
          </div>
          <button type="button" className="btn-text" onClick={onClearSelection}>
            Change
          </button>
        </div>

        <p className="table-note">{table.note}</p>

        <dl className="booking-snapshot">
          <div>
            <dt>Date</dt>
            <dd>{formatReadableDate(date)}</dd>
          </div>
          <div>
            <dt>Seating</dt>
            <dd>{time}</dd>
          </div>
          <div>
            <dt>Party</dt>
            <dd>{party} {party === 1 ? 'guest' : 'guests'}</dd>
          </div>
          <div>
            <dt>Capacity</dt>
            <dd>{table.min}–{table.max} seats</dd>
          </div>
        </dl>

        <form ref={formRef} className="reservation-form" onSubmit={handleSubmit} noValidate>
          <div className="field">
            <label htmlFor="guest-name">Full Name</label>
            <input
              type="text"
              id="guest-name"
              name="guestName"
              required
              minLength={2}
              autoComplete="name"
              data-error="guest-name-error"
            />
            <div id="guest-name-error" className="error-msg">
              Please enter the primary guest’s full name.
            </div>
          </div>

          <div className="field">
            <label htmlFor="guest-email">Email Address</label>
            <span id="guest-email-hint" className="hint">
              Confirmation will be sent to this address (e.g. claire@example.com)
            </span>
            <input
              type="email"
              id="guest-email"
              name="guestEmail"
              required
              autoComplete="email"
              aria-describedby="guest-email-hint"
              data-error="guest-email-error"
            />
            <div id="guest-email-error" className="error-msg">
              Enter a valid email address in the format name@domain.com.
            </div>
          </div>

          <div className="field">
            <label htmlFor="guest-phone">Telephone</label>
            <span id="guest-phone-hint" className="hint">
              Used only for day-of seating updates
            </span>
            <input
              type="tel"
              id="guest-phone"
              name="guestPhone"
              required
              pattern="[+0-9()\s\-]{7,20}"
              autoComplete="tel"
              aria-describedby="guest-phone-hint"
              data-error="guest-phone-error"
            />
            <div id="guest-phone-error" className="error-msg">
              Enter a valid telephone number (7 to 20 digits).
            </div>
          </div>

          <div className="field">
            <label htmlFor="guest-occasion">Dining Preference</label>
            <select id="guest-occasion" name="occasion" defaultValue="Standard Dining">
              <option value="Standard Dining">Standard Evening Menu</option>
              <option value="Seasonal Tasting">Seasonal Tasting &amp; Wine Pairing</option>
              <option value="Anniversary">Anniversary or Celebration</option>
              <option value="Business">Quiet Business Table</option>
            </select>
          </div>

          <div className="field">
            <label htmlFor="guest-notes">Dietary Requirements or Notes</label>
            <textarea
              id="guest-notes"
              name="notes"
              rows={2}
              placeholder="Allergies, accessibility requests, or wine preferences"
            />
          </div>

          <button type="submit" className="btn-primary">
            Reserve Table {table.code}
          </button>
        </form>
      </div>
    </aside>
  );
}
