import { USE_SQLITE } from '../../lib/db.js';
import Registration from '../../models/Registration.js';
import Exam from '../../models/Exam.js';
import { sqliteDb } from '../../lib/sqlite.js';

export const createRegistration = async (req, res, next) => {
  try {
    const { examId, hallTicket } = req.body;
    const studentId = req.user._id ?? req.user.id;

    if (USE_SQLITE) {
      const exam = sqliteDb.getExamById(parseInt(examId, 10));
      if (!exam) {
        return res.status(404).json({ message: 'Exam not found.' });
      }
      if (new Date() > new Date(exam.registrationDeadline)) {
        return res.status(400).json({ message: 'Registration deadline has passed.' });
      }
      const existing = sqliteDb.findRegistrationByStudentAndExam(
        parseInt(studentId, 10),
        parseInt(examId, 10)
      );
      if (existing) {
        return res.status(400).json({ message: 'Already registered for this exam.' });
      }
      try {
        const reg = sqliteDb.createRegistration({
          studentId: parseInt(studentId, 10),
          examId: parseInt(examId, 10),
          hallTicket: hallTicket || '',
        });
        return res.status(201).json(reg);
      } catch (e) {
        if (e.code === 'SQLITE_CONSTRAINT' || e.message?.includes('UNIQUE')) {
          return res.status(400).json({ message: 'Already registered for this exam.' });
        }
        throw e;
      }
    }

    const exam = await Exam.findById(examId);
    if (!exam) {
      return res.status(404).json({ message: 'Exam not found.' });
    }

    if (new Date() > new Date(exam.registrationDeadline)) {
      return res.status(400).json({ message: 'Registration deadline has passed.' });
    }

    const existing = await Registration.findOne({
      student: studentId,
      exam: examId,
    });

    if (existing) {
      return res.status(400).json({ message: 'Already registered for this exam.' });
    }

    const registration = await Registration.create({
      student: studentId,
      exam: examId,
      hallTicket: hallTicket || '',
    });

    const populated = await Registration.findById(registration._id)
      .populate('exam', 'examTitle subject department semester examDate')
      .lean();

    res.status(201).json(populated);
  } catch (err) {
    next(err);
  }
};

export const getMyRegistrations = async (req, res, next) => {
  try {
    const studentId = req.user._id ?? req.user.id;

    if (USE_SQLITE) {
      const registrations = sqliteDb.getRegistrationsByStudent(parseInt(studentId, 10));
      return res.json({ registrations });
    }

    const registrations = await Registration.find({ student: studentId })
      .populate('exam', 'examTitle subject department semester examDate registrationDeadline examType')
      .sort({ createdAt: -1 })
      .lean();

    res.json({ registrations });
  } catch (err) {
    next(err);
  }
};

export const getAllRegistrations = async (req, res, next) => {
  try {
    const { department, semester, subject, examType, status } = req.query;

    if (USE_SQLITE) {
      let registrations = sqliteDb.getAllRegistrations();
      if (department) registrations = registrations.filter((r) => r.exam?.department === department);
      if (semester) registrations = registrations.filter((r) => r.exam?.semester === semester);
      if (subject) registrations = registrations.filter((r) => r.exam?.subject === subject);
      if (examType) registrations = registrations.filter((r) => r.exam?.examType === examType);
      if (status) registrations = registrations.filter((r) => r.status === status);
      return res.json({ registrations });
    }

    const registrations = await Registration.find({})
      .populate('student', 'name email')
      .populate('exam', 'examTitle subject department semester examDate examType')
      .sort({ createdAt: -1 })
      .lean();

    let filtered = registrations;
    if (department) filtered = filtered.filter((r) => r.exam?.department === department);
    if (semester) filtered = filtered.filter((r) => r.exam?.semester === semester);
    if (subject) filtered = filtered.filter((r) => r.exam?.subject === subject);
    if (examType) filtered = filtered.filter((r) => r.exam?.examType === examType);
    if (status) filtered = filtered.filter((r) => r.status === status);

    res.json({ registrations: filtered });
  } catch (err) {
    next(err);
  }
};

export const updateRegistration = async (req, res, next) => {
  try {
    const { status, hallTicket } = req.body;
    const id = req.params.id;

    if (USE_SQLITE) {
      const reg = sqliteDb.getRegistrationById(parseInt(id, 10));
      if (!reg) {
        return res.status(404).json({ message: 'Registration not found.' });
      }
      if (req.user.role === 'admin') {
        if (status) sqliteDb.updateRegistration(parseInt(id, 10), { status });
        if (hallTicket !== undefined) sqliteDb.updateRegistration(parseInt(id, 10), { hallTicket });
      } else {
        if (new Date() > new Date(reg.exam?.registrationDeadline)) {
          return res.status(400).json({ message: 'Cannot edit after deadline.' });
        }
        if (hallTicket !== undefined) sqliteDb.updateRegistration(parseInt(id, 10), { hallTicket });
      }
      const updated = sqliteDb.getRegistrationById(parseInt(id, 10));
      return res.json(updated);
    }

    const reg = await Registration.findById(id)
      .populate('exam', 'registrationDeadline')
      .populate('student', 'name email');

    if (!reg) {
      return res.status(404).json({ message: 'Registration not found.' });
    }

    if (req.user.role === 'admin') {
      if (status) reg.status = status;
      if (hallTicket !== undefined) reg.hallTicket = hallTicket;
    } else {
      if (new Date() > new Date(reg.exam.registrationDeadline)) {
        return res.status(400).json({ message: 'Cannot edit after deadline.' });
      }
      if (hallTicket !== undefined) reg.hallTicket = hallTicket;
    }

    await reg.save();
    const updated = await Registration.findById(reg._id)
      .populate('exam', 'examTitle subject department semester examDate')
      .populate('student', 'name email')
      .lean();

    res.json(updated);
  } catch (err) {
    next(err);
  }
};

export const deleteRegistration = async (req, res, next) => {
  try {
    const id = req.params.id;

    if (USE_SQLITE) {
      const reg = sqliteDb.getRegistrationById(parseInt(id, 10));
      if (!reg) {
        return res.status(404).json({ message: 'Registration not found.' });
      }
      const currentUserId = parseInt(req.user._id ?? req.user.id, 10);
      const regStudentId = reg.student?._id ?? reg.student?.id;
      if (req.user.role === 'student' && regStudentId !== currentUserId) {
        return res.status(403).json({ message: 'Not authorized to delete this registration.' });
      }
      if (
        req.user.role === 'student' &&
        reg.exam &&
        new Date() > new Date(reg.exam.registrationDeadline)
      ) {
        return res.status(400).json({ message: 'Cannot delete after deadline.' });
      }
      sqliteDb.deleteRegistration(parseInt(id, 10));
      return res.json({ message: 'Registration deleted successfully.' });
    }

    const reg = await Registration.findById(id).populate('exam');

    if (!reg) {
      return res.status(404).json({ message: 'Registration not found.' });
    }

    if (req.user.role === 'student' && reg.student.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this registration.' });
    }

    if (req.user.role === 'student' && reg.exam && new Date() > new Date(reg.exam.registrationDeadline)) {
      return res.status(400).json({ message: 'Cannot delete after deadline.' });
    }

    await Registration.findByIdAndDelete(id);
    res.json({ message: 'Registration deleted successfully.' });
  } catch (err) {
    next(err);
  }
};

export const getDashboardStats = async (req, res, next) => {
  try {
    if (USE_SQLITE) {
      const stats = sqliteDb.getStats();
      return res.json(stats);
    }

    const [totalExams, totalRegistrations, pendingRegistrations, approvedRegistrations] =
      await Promise.all([
        Exam.countDocuments({ isActive: true }),
        Registration.countDocuments(),
        Registration.countDocuments({ status: 'pending' }),
        Registration.countDocuments({ status: 'approved' }),
      ]);

    res.json({
      totalExams,
      totalRegistrations,
      pendingRegistrations,
      approvedRegistrations,
    });
  } catch (err) {
    next(err);
  }
};
