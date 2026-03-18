import { USE_SQLITE } from '../../lib/db.js';
import Exam from '../../models/Exam.js';
import { sqliteDb } from '../../lib/sqlite.js';

export const getExams = async (req, res, next) => {
  try {
    const { department, semester, subject, examType } = req.query;
    const filter = {};

    if (department) filter.department = department;
    if (semester) filter.semester = semester;
    if (subject) filter.subject = subject;
    if (examType) filter.examType = examType;

    if (USE_SQLITE) {
      const exams = sqliteDb.getExams(filter);
      return res.json({ exams });
    }

    const mongoFilter = { isActive: true, ...filter };
    const exams = await Exam.find(mongoFilter)
      .sort({ registrationDeadline: 1 })
      .lean();

    res.json({ exams });
  } catch (err) {
    next(err);
  }
};

export const getExamById = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (USE_SQLITE) {
      const exam = sqliteDb.getExamById(parseInt(id, 10));
      if (!exam) {
        return res.status(404).json({ message: 'Exam not found.' });
      }
      return res.json(exam);
    }

    const exam = await Exam.findById(id).lean();
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found.' });
    }
    res.json(exam);
  } catch (err) {
    next(err);
  }
};

export const createExam = async (req, res, next) => {
  try {
    const data = { ...req.body };
    data.examDate = new Date(data.examDate).toISOString();
    data.registrationDeadline = new Date(data.registrationDeadline).toISOString();

    if (USE_SQLITE) {
      const exam = sqliteDb.createExam(data);
      return res.status(201).json(exam);
    }

    const exam = await Exam.create(req.body);
    res.status(201).json(exam);
  } catch (err) {
    next(err);
  }
};

export const updateExam = async (req, res, next) => {
  try {
    const id = req.params.id;
    const data = { ...req.body };
    if (data.examDate) data.examDate = new Date(data.examDate).toISOString();
    if (data.registrationDeadline) data.registrationDeadline = new Date(data.registrationDeadline).toISOString();

    if (USE_SQLITE) {
      const exam = sqliteDb.updateExam(parseInt(id, 10), data);
      if (!exam) {
        return res.status(404).json({ message: 'Exam not found.' });
      }
      return res.json(exam);
    }

    const exam = await Exam.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true,
    });

    if (!exam) {
      return res.status(404).json({ message: 'Exam not found.' });
    }
    res.json(exam);
  } catch (err) {
    next(err);
  }
};

export const deleteExam = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (USE_SQLITE) {
      const deleted = sqliteDb.deleteExam(parseInt(id, 10));
      if (!deleted) {
        return res.status(404).json({ message: 'Exam not found.' });
      }
      return res.json({ message: 'Exam deleted successfully.' });
    }

    const exam = await Exam.findByIdAndDelete(id);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found.' });
    }
    res.json({ message: 'Exam deleted successfully.' });
  } catch (err) {
    next(err);
  }
};
