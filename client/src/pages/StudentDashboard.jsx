import { Link } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import styles from './Dashboard.module.css';

export default function StudentDashboard() {
  return (
    <Layout>
      <h1 className={styles.title}>Student Dashboard</h1>
      <p className={styles.subtitle}>Manage your exam registrations</p>

      <div className={styles.grid}>
        <Link to="/exams" className={styles.card}>
          <h3>Available Exams</h3>
          <p>Browse and register for upcoming exams</p>
        </Link>
        <Link to="/registrations" className={styles.card}>
          <h3>My Registrations</h3>
          <p>View and manage your submitted registrations</p>
        </Link>
      </div>
    </Layout>
  );
}
