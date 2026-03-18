import { useState, useEffect } from 'react';
import Layout from '../components/Layout/Layout';
import { registrationsAPI } from '../services/api';
import styles from './AdminRegistrations.module.css';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

function StatusBadge({ status }) {
  const cls = status === 'approved' ? styles.approved : status === 'rejected' ? styles.rejected : styles.pending;
  return <span className={`${styles.badge} ${cls}`}>{status}</span>;
}

export default function AdminRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ department: '', semester: '', subject: '', status: '' });

  const fetchRegistrations = () => {
    setLoading(true);
    registrationsAPI
      .getAll(filters)
      .then(({ data }) => setRegistrations(data.registrations || []))
      .catch(() => setError('Failed to load registrations'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleFilter = (e) => {
    e.preventDefault();
    fetchRegistrations();
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await registrationsAPI.update(id, { status: newStatus });
      fetchRegistrations();
    } catch (err) {
      alert(err.response?.data?.message || 'Update failed.');
    }
  };

  const depts = [...new Set(registrations.map((r) => r.exam?.department).filter(Boolean))];
  const semesters = [...new Set(registrations.map((r) => r.exam?.semester).filter(Boolean))];
  const subjects = [...new Set(registrations.map((r) => r.exam?.subject).filter(Boolean))];

  return (
    <Layout>
      <h1 className={styles.title}>All Registrations</h1>
      <p className={styles.subtitle}>Filter and manage student registrations</p>

      <form onSubmit={handleFilter} className={styles.filters}>
        <select
          value={filters.department}
          onChange={(e) => setFilters((p) => ({ ...p, department: e.target.value }))}
          className={styles.select}
        >
          <option value="">All Departments</option>
          {depts.map((d) => (
            <option key={d} value={d}>{d}</option>
          ))}
        </select>
        <select
          value={filters.semester}
          onChange={(e) => setFilters((p) => ({ ...p, semester: e.target.value }))}
          className={styles.select}
        >
          <option value="">All Semesters</option>
          {semesters.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={filters.subject}
          onChange={(e) => setFilters((p) => ({ ...p, subject: e.target.value }))}
          className={styles.select}
        >
          <option value="">All Subjects</option>
          {subjects.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <select
          value={filters.status}
          onChange={(e) => setFilters((p) => ({ ...p, status: e.target.value }))}
          className={styles.select}
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
        <button type="submit" className={styles.filterBtn}>Apply</button>
      </form>

      {loading && <p>Loading...</p>}
      {error && <div className={styles.alert}>{error}</div>}

      {!loading && !error && registrations.length === 0 && (
        <div className={styles.empty}>No registrations match your filters.</div>
      )}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Student</th>
              <th>Exam</th>
              <th>Subject</th>
              <th>Department</th>
              <th>Semester</th>
              <th>Exam Date</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {registrations.map((reg) => (
              <tr key={reg._id}>
                <td>
                  <div>{reg.student?.name}</div>
                  <div className={styles.email}>{reg.student?.email}</div>
                </td>
                <td>{reg.exam?.examTitle}</td>
                <td>{reg.exam?.subject}</td>
                <td>{reg.exam?.department}</td>
                <td>{reg.exam?.semester}</td>
                <td>{formatDate(reg.exam?.examDate)}</td>
                <td><StatusBadge status={reg.status} /></td>
                <td>
                  {reg.status !== 'approved' && (
                    <button
                      type="button"
                      className={styles.linkBtn}
                      onClick={() => handleStatusChange(reg._id, 'approved')}
                    >
                      Approve
                    </button>
                  )}
                  {reg.status !== 'rejected' && (
                    <button
                      type="button"
                      className={styles.linkBtnDanger}
                      onClick={() => handleStatusChange(reg._id, 'rejected')}
                    >
                      Reject
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
