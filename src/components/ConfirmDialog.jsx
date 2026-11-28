import { useEffect, useRef } from 'react';
import { TABLES, ZONE_LABELS, formatReadableDate } from '../data/tables';
import { attachDialogEnhancements, closeTopLayer } from '../utils/dialogTopLayer';

export default function ConfirmDialog({ booking, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    return attachDialogEnhancements(dialog, onClose);
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (booking && !dialog.open) {
      dialog.showModal();
    } else if (!booking && dialog.open) {
      closeTopLayer(dialog);
    }
  }, [booking]);

  const table = booking ? TABLES.find((t) => t.id === booking.tableId) : null;

  return (
    <dialog
      ref={dialogRef}
      className="modal-dialog"
      closedby="any"
      aria-labelledby="confirm-dialog-title"
    >
      {booking && table && (
        <div className="dialog-shell">
          <div className="dialog-head">
            <p className="eyebrow">Reservation Confirmed</p>
            <h1 id="confirm-dialog-title" className="dialog-title">
              We look forward to welcoming you
            </h1>
          </div>
          <div className="receipt-card">
            <div className="receipt-ref">Reference {booking.ref}</div>
            <dl className="receipt-grid">
              <div>
                <dt>Guest</dt>
                <dd>{booking.guestName}</dd>
              </div>
              <div>
                <dt>Table</dt>
                <dd>Table {booking.tableId} ({ZONE_LABELS[table.zone]})</dd>
              </div>
              <div>
                <dt>Date</dt>
                <dd>{formatReadableDate(booking.date)}</dd>
              </div>
              <div>
                <dt>Seating</dt>
                <dd>{booking.time} · {booking.party} {booking.party === 1 ? 'guest' : 'guests'}</dd>
              </div>
              <div>
                <dt>Preference</dt>
                <dd>{booking.occasion}</dd>
              </div>
              <div>
                <dt>Contact</dt>
                <dd>{booking.guestEmail}</dd>
              </div>
            </dl>
          </div>
          <div className="dialog-actions">
            <button
              type="button"
              className="btn-primary"
              autoFocus
              onClick={() => closeTopLayer(dialogRef.current, onClose)}
            >
              Done
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}
