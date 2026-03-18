import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import { registrationsAPI } from '../services/api';
import Button from '../components/ui/Button';
import styles from './Registrations.module.css';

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

export default function MyRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchRegistrations = () => {
    registrationsAPI
      .getMy()
      .then(({ data }) => setRegistrations(data.registrations || []))
      .catch(() => setError('Failed to load registrations'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchRegistrations();
  }, []);

  const handleDelete = async (id, exam) => {
    const deadline = exam?.registrationDeadline;
    if (deadline && new Date(deadline) < new Date()) {
      alert('Cannot delete after deadline.');
      return;
    }
    if (!window.confirm('Remove this registration?')) return;
    try {
      await registrationsAPI.delete(id);
      fetchRegistrations();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    }
  };

  return (
    <Layout>
      <h1 className={styles.title}>My Registrations</h1>
      <p className={styles.subtitle}>View and manage your exam registrations</p>

      {loading && <p>Loading...</p>}
      {error && <div className={styles.alert}>{error}</div>}

      {!loading && !error && registrations.length === 0 && (
        <div className={styles.empty}>
          No registrations yet. <Link to="/exams">Browse available exams</Link> to register.
        </div>
      )}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Exam</th>
              <th>Subject</th>
              <th>Department</th>
              <th>Exam Date</th>
              <th>Deadline</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {registrations.map((reg) => (
              <tr key={reg._id}>
                <td>{reg.exam?.examTitle}</td>
                <td>{reg.exam?.subject}</td>
                <td>{reg.exam?.department}</td>
                <td>{formatDate(reg.exam?.examDate)}</td>
                <td>{formatDate(reg.exam?.registrationDeadline)}</td>
                <td><StatusBadge status={reg.status} /></td>
                <td>
                  {reg.exam && new Date(reg.exam.registrationDeadline) > new Date() && (
                    <button
                      type="button"
                      className={styles.linkBtn}
                      onClick={() => handleDelete(reg._id, reg.exam)}
                    >
                      Remove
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
