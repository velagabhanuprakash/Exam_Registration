import { body, param, query, validationResult } from 'express-validator';

export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const messages = errors.array().map((e) => e.msg);
    return res.status(400).json({ message: messages.join('. ') });
  }
  next();
};

export const registerValidator = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').trim().isEmail().withMessage('Valid email is required'),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isLength({ min: 4 })
    .withMessage('Password must be at least 4 characters'),
  body('role')
    .optional()
    .isIn(['student', 'admin'])
    .withMessage('Role must be student or admin'),
];

export const loginValidator = [
  body('email').trim().isEmail().withMessage('Valid email is required'),
  body('password').notEmpty().withMessage('Password is required'),
];

export const examValidator = [
  body('examTitle').trim().notEmpty().withMessage('Exam title is required'),
  body('subject').trim().notEmpty().withMessage('Subject is required'),
  body('department').trim().notEmpty().withMessage('Department is required'),
  body('semester').trim().notEmpty().withMessage('Semester is required'),
  body('examDate').isISO8601().withMessage('Valid exam date is required'),
  body('registrationDeadline')
    .isISO8601()
    .withMessage('Valid registration deadline is required'),
  body('instructions').optional().trim(),
  body('examType')
    .optional()
    .isIn(['midterm', 'final', 'internal', 'practical'])
    .withMessage('Invalid exam type'),
];

export const examUpdateValidator = [
  body('examTitle').optional().trim().notEmpty().withMessage('Exam title cannot be empty'),
  body('subject').optional().trim().notEmpty().withMessage('Subject cannot be empty'),
  body('department').optional().trim().notEmpty().withMessage('Department cannot be empty'),
  body('semester').optional().trim().notEmpty().withMessage('Semester cannot be empty'),
  body('examDate').optional().isISO8601().withMessage('Valid exam date is required'),
  body('registrationDeadline')
    .optional()
    .isISO8601()
    .withMessage('Valid registration deadline is required'),
  body('instructions').optional().trim(),
  body('examType')
    .optional()
    .isIn(['midterm', 'final', 'internal', 'practical'])
    .withMessage('Invalid exam type'),
];

export const registrationValidator = [
  body('examId').isMongoId().withMessage('Valid exam ID is required'),
  body('hallTicket').optional().trim(),
];

export const mongoIdParam = [param('id').isMongoId().withMessage('Invalid ID')];
