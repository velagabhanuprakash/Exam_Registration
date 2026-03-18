import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import styles from './Layout.module.css';

export default function Layout({ children }) {
  const { user, logout, isAdmin } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className={styles.wrapper}>
      <header className={styles.header}>
        <Link to={isAdmin ? '/admin' : '/dashboard'} className={styles.logo}>
          Exam Registration Portal
        </Link>
        <nav className={styles.nav}>
          {user && (
            <>
              {isAdmin ? (
                <>
                  <Link to="/admin">Dashboard</Link>
                  <Link to="/admin/exams">Exams</Link>
                  <Link to="/admin/registrations">Registrations</Link>
                </>
              ) : (
                <>
                  <Link to="/dashboard">Dashboard</Link>
                  <Link to="/exams">Available Exams</Link>
                  <Link to="/registrations">My Registrations</Link>
                </>
              )}
              <span className={styles.user}>{user.name}</span>
              <button type="button" onClick={handleLogout} className={styles.logout}>
                Logout
              </button>
            </>
          )}
        </nav>
      </header>
      <main className={styles.main}>{children}</main>
    </div>
  );
}
