import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/Layout/Layout';
import { examsAPI, registrationsAPI } from '../services/api';
import Input from '../components/ui/Input';
import Button from '../components/ui/Button';
import styles from './ExamRegistration.module.css';

function formatDate(d) {
  return new Date(d).toISOString().slice(0, 16);
}

export default function ExamRegistration() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [exam, setExam] = useState(null);
  const [hallTicket, setHallTicket] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    examsAPI
      .getById(id)
      .then(({ data }) => setExam(data))
      .catch(() => setError('Exam not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await registrationsAPI.create({ examId: id, hallTicket });
      navigate('/registrations', { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Layout><p>Loading...</p></Layout>;
  if (error && !exam) return <Layout><div className={styles.alert}>{error}</div></Layout>;

  const deadlinePassed = new Date(exam.registrationDeadline) < new Date();

  return (
    <Layout>
      <h1 className={styles.title}>Register for Exam</h1>

      <div className={styles.examInfo}>
        <h2>{exam.examTitle}</h2>
        <p><strong>Subject:</strong> {exam.subject}</p>
        <p><strong>Department:</strong> {exam.department}</p>
        <p><strong>Semester:</strong> {exam.semester}</p>
        <p><strong>Exam Date:</strong> {new Date(exam.examDate).toLocaleDateString()}</p>
        <p><strong>Registration Deadline:</strong> {new Date(exam.registrationDeadline).toLocaleString()}</p>
      </div>

      {deadlinePassed ? (
        <div className={styles.alert}>Registration deadline has passed.</div>
      ) : (
        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.alert}>{error}</div>}
          <Input
            label="Hall Ticket / Roll Number (optional)"
            value={hallTicket}
            onChange={(e) => setHallTicket(e.target.value)}
            placeholder="Enter if applicable"
          />
          <div className={styles.actions}>
            <Button type="submit" loading={submitting}>Submit Registration</Button>
            <Button type="button" variant="secondary" onClick={() => navigate(-1)}>
              Cancel
            </Button>
          </div>
        </form>
      )}
    </Layout>
  );
}
