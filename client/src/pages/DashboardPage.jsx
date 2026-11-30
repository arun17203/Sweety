import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchDailyReport } from '../api/reportsApi.js';
import Layout from '../components/Layout.jsx';
import StatCard from '../components/StatCard.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { formatDisplayDate, getTodayDateString } from '../utils/constants.js';

export default function DashboardPage() {
  const { user } = useAuth();
  const today = getTodayDateString();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadDashboard() {
      setLoading(true);
      setError('');
      try {
        const res = await fetchDailyReport(today);
        if (active) {
          setReport(res.data);
        }
      } catch (err) {
        if (active) {
          setError(err.message || "Could not load today's summary.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadDashboard();
    return () => {
      active = false;
    };
  }, [today]);

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Welcome, {user?.name}</h1>
          <p className="page-subtitle">
            Today&apos;s blood glucose overview ({formatDisplayDate(today)})
          </p>
        </div>
        <div className="form-actions">
          <Link to="/readings" className="btn btn-primary">
            Manage Readings
          </Link>
          <Link to="/reports" className="btn btn-secondary">
            View Reports
          </Link>
        </div>
      </div>

      {error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="card">
          <div className="loading-box">Loading today&apos;s readings...</div>
        </div>
      ) : (
        <>
          <div className="stats-grid">
            <StatCard label="Highest Reading" value={report?.highest} unit="mg/dl" />
            <StatCard label="Lowest Reading" value={report?.lowest} unit="mg/dl" />
            <StatCard label="Average Reading" value={report?.average} unit="mg/dl" />
            <StatCard label="Number of Readings" value={report?.count ?? 0} />
          </div>

          <div className="card">
            <h2 className="card-title">Today&apos;s Readings</h2>
            {!report?.readings?.length ? (
              <div className="empty-state">
                <p>You have not logged any readings for today yet.</p>
                <Link to="/readings" className="btn btn-primary btn-sm">
                  Add Today&apos;s First Reading
                </Link>
              </div>
            ) : (
              <div className="table-wrapper">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Time Slot</th>
                      <th>Glucose Value</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.readings.map((reading) => (
                      <tr key={reading.id}>
                        <td>
                          <span className="slot-badge">{reading.slot}</span>
                        </td>
                        <td>
                          <strong>{reading.value}</strong> mg/dl
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </Layout>
  );
}
