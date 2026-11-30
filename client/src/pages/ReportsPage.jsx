import { useEffect, useState } from 'react';
import {
  fetchDailyReport,
  fetchMonthlyReport,
  fetchMonthToDateReport,
} from '../api/reportsApi.js';
import Layout from '../components/Layout.jsx';
import StatCard from '../components/StatCard.jsx';
import { formatDisplayDate, getTodayDateString } from '../utils/constants.js';

const REPORT_TABS = [
  { id: 'daily', label: 'Daily Report' },
  { id: 'monthToDate', label: 'Month-to-Date' },
  { id: 'monthly', label: 'Previous Month' },
];

export default function ReportsPage() {
  const [selectedDate, setSelectedDate] = useState(getTodayDateString());
  const [activeTab, setActiveTab] = useState('daily');
  const [reports, setReports] = useState({
    daily: null,
    monthToDate: null,
    monthly: null,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;

    async function loadReports() {
      setLoading(true);
      setError('');
      try {
        const [dailyRes, mtdRes, monthlyRes] = await Promise.all([
          fetchDailyReport(selectedDate),
          fetchMonthToDateReport(selectedDate),
          fetchMonthlyReport(selectedDate),
        ]);

        if (active) {
          setReports({
            daily: dailyRes.data,
            monthToDate: mtdRes.data,
            monthly: monthlyRes.data,
          });
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Could not load reports.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadReports();
    return () => {
      active = false;
    };
  }, [selectedDate]);

  const currentReport = reports[activeTab];

  function getPeriodText() {
    if (!currentReport) return '';
    if (activeTab === 'daily') {
      return `Selected date: ${formatDisplayDate(currentReport.date)}`;
    }
    return `Date range: ${formatDisplayDate(currentReport.startDate)} – ${formatDisplayDate(currentReport.endDate)}`;
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1 className="page-title">Glucose Reports</h1>
          <p className="page-subtitle">
            Review your daily, month-to-date, and previous-month summaries.
          </p>
        </div>

        <div className="form-group" style={{ marginBottom: 0, minWidth: '200px' }}>
          <label className="form-label" htmlFor="report-date">
            Select Date
          </label>
          <input
            id="report-date"
            type="date"
            className="form-input"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
          />
        </div>
      </div>

      <div className="tabs" role="tablist" aria-label="Report types">
        {REPORT_TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error ? (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      ) : null}

      {loading ? (
        <div className="card">
          <div className="loading-box">Loading report data...</div>
        </div>
      ) : currentReport ? (
        <>
          <div className="card" style={{ padding: '14px 20px' }}>
            <strong>{getPeriodText()}</strong>
          </div>

          {currentReport.count === 0 ? (
            <div className="card">
              <div className="empty-state">
                <p>No readings were recorded for this period.</p>
              </div>
            </div>
          ) : (
            <>
              <div className="stats-grid">
                <StatCard label="Highest Reading" value={currentReport.highest} unit="mg/dl" />
                <StatCard label="Lowest Reading" value={currentReport.lowest} unit="mg/dl" />
                <StatCard label="Average Reading" value={currentReport.average} unit="mg/dl" />
                <StatCard label="Number of Readings" value={currentReport.count} />
              </div>

              {activeTab === 'daily' ? (
                <div className="card">
                  <h2 className="card-title">Readings on {formatDisplayDate(currentReport.date)}</h2>
                  <div className="table-wrapper">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Time Slot</th>
                          <th>Glucose Value</th>
                        </tr>
                      </thead>
                      <tbody>
                        {currentReport.readings.map((reading) => (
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
                </div>
              ) : null}
            </>
          )}
        </>
      ) : null}
    </Layout>
  );
}
