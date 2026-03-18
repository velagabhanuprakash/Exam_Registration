import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import { registrationsAPI } from '../services/api';
import styles from './Dashboard.module.css';

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    registrationsAPI
      .getStats()
      .then(({ data }) => setStats(data))
      .catch(() => setError('Failed to load stats'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <Layout>
      <h1 className={styles.title}>Admin Dashboard</h1>
      <p className={styles.subtitle}>Overview of exam registrations</p>

      {loading && <p>Loading...</p>}
      {error && <div className={styles.alert}>{error}</div>}

      {stats && (
        <div className={styles.statsGrid}>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{stats.totalExams}</span>
            <span className={styles.statLabel}>Active Exams</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{stats.totalRegistrations}</span>
            <span className={styles.statLabel}>Total Registrations</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{stats.pendingRegistrations}</span>
            <span className={styles.statLabel}>Pending</span>
          </div>
          <div className={styles.statCard}>
            <span className={styles.statValue}>{stats.approvedRegistrations}</span>
            <span className={styles.statLabel}>Approved</span>
          </div>
        </div>
      )}

      <div className={styles.grid}>
        <Link to="/admin/exams" className={styles.card}>
          <h3>Manage Exams</h3>
          <p>Create, edit, and delete exam listings</p>
        </Link>
        <Link to="/admin/registrations" className={styles.card}>
          <h3>View Registrations</h3>
          <p>Filter and manage student registrations</p>
        </Link>
      </div>
    </Layout>
  );
}
