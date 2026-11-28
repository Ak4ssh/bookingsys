import { TABLES, ZONE_LABELS, formatReadableDate, isTableEligible } from '../data/tables';

export default function FloorPlan({
  date,
  time,
  party,
  zone,
  selectedTableId,
  reservedIds,
  onSelectTable
}) {
  const availableCount = TABLES.reduce((count, table) => {
    const reserved = reservedIds.has(table.id);
    const eligible = isTableEligible(table, party);
    const dimmed = zone !== 'all' && zone !== table.zone;
    return !reserved && eligible && !dimmed ? count + 1 : count;
  }, 0);

  return (
    <section className="floor-section" aria-labelledby="floor-heading">
      <div className="floor-header">
        <div>
          <h1 id="floor-heading" className="section-title">Dining Room Plan</h1>
          <p className="section-subtitle">
            {availableCount} {availableCount === 1 ? 'table' : 'tables'} available for {party}{' '}
            {party === 1 ? 'guest' : 'guests'} at {time} on {formatReadableDate(date)}
          </p>
        </div>
        <ul className="legend" aria-label="Table status legend">
          <li className="legend-item"><span className="swatch swatch-available" />Available</li>
          <li className="legend-item"><span className="swatch swatch-selected" />Selected</li>
          <li className="legend-item"><span className="swatch swatch-reserved" />Reserved</li>
          <li className="legend-item"><span className="swatch swatch-ineligible" />Capacity Mismatch</li>
        </ul>
      </div>

      <div className="floor-plan-wrap">
        <div className="floor-plan" role="group" aria-label="Interactive restaurant seating map">
          <div className="arch-zone arch-counter">
            <span className="zone-tag">Chef’s Counter · Open Hearth</span>
            <div className="hearth-strip" aria-hidden="true">Wood Hearth &amp; Pass</div>
          </div>

          <div className="arch-zone arch-main">
            <span className="zone-tag">Main Dining Room</span>
            <div className="sommelier-station" aria-hidden="true">Wine Cellar &amp; Sommelier</div>
          </div>

          <div className="arch-zone arch-conservatory">
            <span className="zone-tag">The Conservatory</span>
            <div className="courtyard-edge" aria-hidden="true">Courtyard Glass</div>
          </div>

          <div className="tables-layer">
            {TABLES.map((table) => {
              const reserved = reservedIds.has(table.id);
              const eligible = isTableEligible(table, party);
              const selected = selectedTableId === table.id;
              const dimmed = zone !== 'all' && zone !== table.zone;

              const classes = ['table-node'];
              if (selected) classes.push('is-selected');
              if (reserved) classes.push('is-reserved');
              else if (!eligible) classes.push('is-ineligible');
              if (dimmed) classes.push('is-dimmed');

              const statusText = reserved
                ? 'Reserved'
                : !eligible
                  ? `Fits ${table.min}–${table.max}`
                  : 'Available';

              return (
                <button
                  key={table.id}
                  type="button"
                  className={classes.join(' ')}
                  data-shape={table.shape}
                  style={{
                    left: `${table.x}px`,
                    top: `${table.y}px`,
                    width: `${table.w}px`,
                    height: `${table.h}px`
                  }}
                  disabled={reserved || !eligible}
                  aria-pressed={selected}
                  aria-label={`Table ${table.code}, ${ZONE_LABELS[table.zone]}, ${table.min} to ${table.max} guests, ${statusText}`}
                  onClick={() => onSelectTable(selected ? null : table.id)}
                >
                  <span className="table-code">{table.code}</span>
                  <span className="table-cap">{reserved ? 'Booked' : `${table.min}–${table.max}`}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
