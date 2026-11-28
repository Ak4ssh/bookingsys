import { useEffect, useRef } from 'react';
import { formatReadableDate } from '../data/tables';
import { attachDialogEnhancements, closeTopLayer } from '../utils/dialogTopLayer';

export default function ReservationsDialog({ open, bookings, onCancelBooking, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    return attachDialogEnhancements(dialog, onClose);
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) {
      dialog.showModal();
    } else if (!open && dialog.open) {
      closeTopLayer(dialog);
    }
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      className="modal-dialog"
      closedby="any"
      aria-labelledby="reservations-dialog-title"
    >
      <div className="dialog-shell">
        <div className="dialog-head dialog-head-row">
          <div>
            <p className="eyebrow">Guest Ledger</p>
            <h1 id="reservations-dialog-title" className="dialog-title">Your Reservations</h1>
          </div>
          <button
            type="button"
            className="btn-ghost"
            aria-label="Close reservations dialog"
            onClick={() => closeTopLayer(dialogRef.current, onClose)}
          >
            Close
          </button>
        </div>
        <div className="reservations-list">
          {bookings.length === 0 ? (
            <p className="empty-ledger">No upcoming reservations recorded in this session.</p>
          ) : (
            bookings.map((booking) => (
              <div key={booking.ref} className="reservation-item">
                <div>
                  <strong>
                    Table {booking.tableId} · {formatReadableDate(booking.date)} at {booking.time}
                  </strong>
                  <div className="reservation-meta">
                    {booking.guestName} · {booking.party} {booking.party === 1 ? 'guest' : 'guests'} · Ref {booking.ref}
                  </div>
                </div>
                <button
                  type="button"
                  className="btn-text"
                  onClick={() => onCancelBooking(booking.ref)}
                >
                  Cancel
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </dialog>
  );
}
