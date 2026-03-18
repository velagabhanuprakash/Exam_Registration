import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import { examsAPI } from '../services/api';
import styles from './Exams.module.css';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function AvailableExams() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    examsAPI
      .getAll()
      .then(({ data }) => setExams(data.exams || []))
      .catch(() => setError('Failed to load exams'))
      .finally(() => setLoading(false));
  }, []);

  const now = new Date();
  const openExams = exams.filter((e) => new Date(e.registrationDeadline) > now);

  return (
    <Layout>
      <h1 className={styles.title}>Available Exams</h1>
      <p className={styles.subtitle}>Select an exam to register</p>

      {loading && <p>Loading exams...</p>}
      {error && <div className={styles.alert}>{error}</div>}

      {!loading && !error && openExams.length === 0 && (
        <div className={styles.empty}>No exams available for registration at the moment.</div>
      )}

      <div className={styles.list}>
        {openExams.map((exam) => (
          <div key={exam._id} className={styles.card}>
            <div className={styles.cardBody}>
              <h3>{exam.examTitle}</h3>
              <div className={styles.meta}>
                <span>{exam.subject}</span>
                <span>{exam.department}</span>
                <span>Sem {exam.semester}</span>
                <span>{exam.examType}</span>
              </div>
              <p className={styles.date}>
                Exam: {formatDate(exam.examDate)} • Deadline: {formatDate(exam.registrationDeadline)}
              </p>
              {exam.instructions && (
                <p className={styles.instructions}>{exam.instructions}</p>
              )}
            </div>
            <Link to={`/exams/register/${exam._id}`} className={styles.registerBtn}>
              Register
            </Link>
          </div>
        ))}
      </div>
    </Layout>
  );
}
