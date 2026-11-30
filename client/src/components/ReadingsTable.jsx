import { formatDisplayDate } from '../utils/constants.js';

export default function ReadingsTable({ readings, onEdit, onDeleteRequest }) {
  if (!readings.length) {
    return (
      <div className="empty-state">
        <p>No blood glucose readings recorded yet.</p>
      </div>
    );
  }

  return (
    <div className="table-wrapper">
      <table className="data-table">
        <thead>
          <tr>
            <th>Date</th>
            <th>Time Slot</th>
            <th>Value (mg/dl)</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {readings.map((reading) => (
            <tr key={reading.id}>
              <td>{formatDisplayDate(reading.date)}</td>
              <td>
                <span className="slot-badge">{reading.slot}</span>
              </td>
              <td>
                <strong>{reading.value}</strong> mg/dl
              </td>
              <td>
                <div className="table-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => onEdit(reading)}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => onDeleteRequest(reading)}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
