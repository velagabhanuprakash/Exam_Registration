import { Router } from 'express';
import { protect, adminOnly } from '../middleware/auth.js';
import {
  registerValidator,
  loginValidator,
  examValidator,
  examUpdateValidator,
  registrationValidator,
  mongoIdParam,
  validate,
} from '../utils/validators.js';
import * as authController from '../auth/authController.js';
import * as examsController from '../exams/examsController.js';
import * as registrationsController from '../registrations/registrationsController.js';

const router = Router();

// Auth routes
router.post('/auth/register', registerValidator, validate, authController.register);
router.post('/auth/login', loginValidator, validate, authController.login);
router.get('/auth/me', protect, authController.getMe);

// Exam routes (public read for students)
router.get('/exams', examsController.getExams);
router.get('/exams/:id', mongoIdParam, validate, examsController.getExamById);

// Protected exam routes (admin only)
router.post('/exams', protect, adminOnly, examValidator, validate, examsController.createExam);
router.put('/exams/:id', protect, adminOnly, mongoIdParam, examUpdateValidator, validate, examsController.updateExam);
router.delete('/exams/:id', protect, adminOnly, mongoIdParam, validate, examsController.deleteExam);

// Registration routes
router.post(
  '/registrations',
  protect,
  registrationValidator,
  validate,
  registrationsController.createRegistration
);
router.get('/registrations/my', protect, registrationsController.getMyRegistrations);
router.get('/registrations/stats', protect, adminOnly, registrationsController.getDashboardStats);
router.get('/registrations', protect, adminOnly, registrationsController.getAllRegistrations);
router.patch('/registrations/:id', protect, mongoIdParam, validate, registrationsController.updateRegistration);
router.delete('/registrations/:id', protect, mongoIdParam, validate, registrationsController.deleteRegistration);

export default router;
