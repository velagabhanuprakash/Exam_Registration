import { useState, useEffect } from 'react';
import Layout from '../components/Layout/Layout';
import { examsAPI } from '../services/api';
import Button from '../components/ui/Button';
import ExamForm from '../components/ExamForm';
import styles from './AdminExams.module.css';

function formatDate(d) {
  return new Date(d).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export default function AdminExams() {
  const [exams, setExams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);

  const fetchExams = () => {
    examsAPI
      .getAll()
      .then(({ data }) => setExams(data.exams || []))
      .catch(() => setError('Failed to load exams'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchExams();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this exam?')) return;
    try {
      await examsAPI.delete(id);
      fetchExams();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed.');
    }
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditing(null);
    fetchExams();
  };

  return (
    <Layout>
      <div className={styles.header}>
        <h1 className={styles.title}>Manage Exams</h1>
        <Button onClick={() => { setShowForm(true); setEditing(null); }}>
          Add Exam
        </Button>
      </div>

      {showForm && (
        <ExamForm
          exam={editing}
          onSuccess={handleFormSuccess}
          onCancel={() => { setShowForm(false); setEditing(null); }}
        />
      )}

      {loading && <p>Loading...</p>}
      {error && <div className={styles.alert}>{error}</div>}

      {!loading && !error && exams.length === 0 && (
        <div className={styles.empty}>No exams yet. Create one to get started.</div>
      )}

      <div className={styles.tableWrap}>
        <table className={styles.table}>
          <thead>
            <tr>
              <th>Title</th>
              <th>Subject</th>
              <th>Department</th>
              <th>Semester</th>
              <th>Exam Date</th>
              <th>Deadline</th>
              <th>Type</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {exams.map((exam) => (
              <tr key={exam._id}>
                <td>{exam.examTitle}</td>
                <td>{exam.subject}</td>
                <td>{exam.department}</td>
                <td>{exam.semester}</td>
                <td>{formatDate(exam.examDate)}</td>
                <td>{formatDate(exam.registrationDeadline)}</td>
                <td>{exam.examType || 'final'}</td>
                <td>
                  <div className={styles.actions}>
                    <button
                      type="button"
                      className={styles.linkBtn}
                      onClick={() => { setEditing(exam); setShowForm(true); }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      className={styles.linkBtnDanger}
                      onClick={() => handleDelete(exam._id)}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
