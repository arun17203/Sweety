import { useEffect, useState } from 'react';
import { ALLOWED_SLOTS, getTodayDateString } from '../utils/constants.js';
import { validateReadingForm } from '../utils/validation.js';

export default function ReadingForm({ editingReading, onSubmit, onCancelEdit, submitting }) {
  const [date, setDate] = useState(getTodayDateString());
  const [slot, setSlot] = useState(ALLOWED_SLOTS[0]);
  const [value, setValue] = useState('');
  const [validationError, setValidationError] = useState('');

  useEffect(() => {
    if (editingReading) {
      setDate(editingReading.date);
      setSlot(editingReading.slot);
      setValue(String(editingReading.value));
      setValidationError('');
    } else {
      setDate(getTodayDateString());
      setSlot(ALLOWED_SLOTS[0]);
      setValue('');
      setValidationError('');
    }
  }, [editingReading]);

  async function handleSubmit(event) {
    event.preventDefault();
    const error = validateReadingForm({ date, slot, value });
    if (error) {
      setValidationError(error);
      return;
    }

    setValidationError('');
    const succeeded = await onSubmit({
      date,
      slot,
      value: Number(value.trim()),
    });

    if (succeeded && !editingReading) {
      setValue('');
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      {validationError ? (
        <div className="alert alert-error" role="alert">
          {validationError}
        </div>
      ) : null}

      <div className="form-grid">
        <div className="form-group">
          <label className="form-label" htmlFor="reading-date">
            Date
          </label>
          <input
            id="reading-date"
            type="date"
            className="form-input"
            max={getTodayDateString()}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reading-slot">
            Time Slot
          </label>
          <select
            id="reading-slot"
            className="form-select"
            value={slot}
            onChange={(e) => setSlot(e.target.value)}
          >
            {ALLOWED_SLOTS.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="reading-value">
            Glucose Value (mg/dl)
          </label>
          <input
            id="reading-value"
            type="number"
            inputMode="numeric"
            step="1"
            min="40"
            max="600"
            placeholder="e.g. 110"
            className="form-input"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting
              ? editingReading
                ? 'Saving...'
                : 'Adding...'
              : editingReading
                ? 'Save Changes'
                : 'Add Reading'}
          </button>

          {editingReading ? (
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onCancelEdit}
              disabled={submitting}
            >
              Cancel
            </button>
          ) : null}
        </div>
      </div>
    </form>
  );
}
