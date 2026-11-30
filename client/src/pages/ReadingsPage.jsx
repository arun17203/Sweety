import { useEffect, useState } from 'react';
import {
  createReading,
  deleteReading,
  fetchReadings,
  updateReading,
} from '../api/readingsApi.js';
import ConfirmModal from '../components/ConfirmModal.jsx';
import Layout from '../components/Layout.jsx';
import ReadingForm from '../components/ReadingForm.jsx';
import ReadingsTable from '../components/ReadingsTable.jsx';
import { formatDisplayDate } from '../utils/constants.js';

export default function ReadingsPage() {
  const [readings, setReadings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [editingReading, setEditingReading] = useState(null);
  const [readingToDelete, setReadingToDelete] = useState(null);

  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  async function loadReadings() {
    setLoading(true);
    setError('');
    try {
      const res = await fetchReadings();
      setReadings(res.data.readings);
    } catch (err) {
      setError(err.message || 'Could not load readings.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReadings();
  }, []);

  async function handleSaveReading(formData) {
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      if (editingReading) {
        const res = await updateReading(editingReading.id, formData);
        setSuccess(res.message || 'Reading updated successfully.');
        setEditingReading(null);
      } else {
        const res = await createReading(formData);
        setSuccess(res.message || 'Reading added successfully.');
      }
      await loadReadings();
      return true;
    } catch (err) {
      setError(err.message || 'Failed to save reading.');
      return false;
    } finally {
      setSubmitting(false);
    }
  }

  async function handleConfirmDelete() {
    if (!readingToDelete) return;
    setError('');
    setSuccess('');
    setDeleting(true);

    try {
      const res = await deleteReading(readingToDelete.id);
      setSuccess(res.message || 'Reading deleted successfully.');
      if (editingReading?.id === readingToDelete.id) {
        setEditingReading(null);
      }
      setReadingToDelete(null);
      await loadReadings();
    } catch (err) {
      setError(err.message || 'Failed to delete reading.');
      setReadingToDelete(null);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Blood Glucose Readings</h1>
          <p className="page-subtitle">
            Record up to 4 readings per day across your meal slots.
          </p>
        </div>
      </div>

      {error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : null}

      {success ? (
        <div className="alert alert-success" role="status">
          {success}
        </div>
      ) : null}

      <div className="card">
        <h2 className="card-title">
          {editingReading ? 'Edit Reading' : 'Add New Reading'}
        </h2>
        <ReadingForm
          editingReading={editingReading}
          onSubmit={handleSaveReading}
          onCancelEdit={() => {
            setEditingReading(null);
            setError('');
          }}
          submitting={submitting}
        />
      </div>

      <div className="card">
        <h2 className="card-title">Reading History</h2>
        {loading ? (
          <div className="loading-box">Loading readings...</div>
        ) : (
          <ReadingsTable
            readings={readings}
            onEdit={(reading) => {
              setEditingReading(reading);
              setError('');
              setSuccess('');
              window.scrollTo(0, 0);
            }}
            onDeleteRequest={(reading) => setReadingToDelete(reading)}
          />
        )}
      </div>

      <ConfirmModal
        isOpen={Boolean(readingToDelete)}
        title="Delete Reading"
        message={
          readingToDelete
            ? `Are you sure you want to delete the ${readingToDelete.slot} reading (${readingToDelete.value} mg/dl) on ${formatDisplayDate(readingToDelete.date)}?`
            : ''
        }
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setReadingToDelete(null)}
      />
    </Layout>
  );
}
