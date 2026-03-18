import { useState, useEffect } from 'react';
import { examsAPI } from '../services/api';
import Input from './ui/Input';
import Button from './ui/Button';
import styles from './ExamForm.module.css';

const EXAM_TYPES = ['midterm', 'final', 'internal', 'practical'];

export default function ExamForm({ exam, onSuccess, onCancel }) {
  const [form, setForm] = useState({
    examTitle: '',
    subject: '',
    department: '',
    semester: '',
    examDate: '',
    registrationDeadline: '',
    instructions: '',
    examType: 'final',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (exam) {
      setForm({
        examTitle: exam.examTitle || '',
        subject: exam.subject || '',
        department: exam.department || '',
        semester: exam.semester || '',
        examDate: exam.examDate ? new Date(exam.examDate).toISOString().slice(0, 16) : '',
        registrationDeadline: exam.registrationDeadline
          ? new Date(exam.registrationDeadline).toISOString().slice(0, 16)
          : '',
        instructions: exam.instructions || '',
        examType: exam.examType || 'final',
      });
    }
  }, [exam]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((p) => ({ ...p, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const payload = {
      ...form,
      examDate: new Date(form.examDate).toISOString(),
      registrationDeadline: new Date(form.registrationDeadline).toISOString(),
    };
    try {
      if (exam?._id) {
        await examsAPI.update(exam._id, payload);
      } else {
        await examsAPI.create(payload);
      }
      onSuccess();
    } catch (err) {
      setError(err.response?.data?.message || 'Operation failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <h2>{exam ? 'Edit Exam' : 'Add Exam'}</h2>
        <form onSubmit={handleSubmit} className={styles.form}>
          {error && <div className={styles.alert}>{error}</div>}
          <Input
            label="Exam Title"
            name="examTitle"
            value={form.examTitle}
            onChange={handleChange}
            required
          />
          <Input
            label="Subject"
            name="subject"
            value={form.subject}
            onChange={handleChange}
            required
          />
          <Input
            label="Department"
            name="department"
            value={form.department}
            onChange={handleChange}
            required
          />
          <Input
            label="Semester"
            name="semester"
            value={form.semester}
            onChange={handleChange}
            placeholder="e.g. 3, 4, 5"
            required
          />
          <div className={styles.row}>
            <Input
              label="Exam Date"
              name="examDate"
              type="datetime-local"
              value={form.examDate}
              onChange={handleChange}
              required
            />
            <Input
              label="Registration Deadline"
              name="registrationDeadline"
              type="datetime-local"
              value={form.registrationDeadline}
              onChange={handleChange}
              required
            />
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Exam Type</label>
            <select
              name="examType"
              value={form.examType}
              onChange={handleChange}
              className={styles.select}
            >
              {EXAM_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <div className={styles.field}>
            <label className={styles.label}>Instructions (optional)</label>
            <textarea
              name="instructions"
              value={form.instructions}
              onChange={handleChange}
              className={styles.textarea}
              rows={3}
            />
          </div>
          <div className={styles.actions}>
            <Button type="submit" loading={loading}>Save</Button>
            <Button type="button" variant="secondary" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
