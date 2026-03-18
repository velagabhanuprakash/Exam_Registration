import mongoose from 'mongoose';

const examSchema = new mongoose.Schema(
  {
    examTitle: {
      type: String,
      required: [true, 'Exam title is required'],
      trim: true,
      maxlength: [200, 'Title cannot exceed 200 characters'],
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
    },
    semester: {
      type: String,
      required: [true, 'Semester is required'],
      trim: true,
    },
    examDate: {
      type: Date,
      required: [true, 'Exam date is required'],
    },
    registrationDeadline: {
      type: Date,
      required: [true, 'Registration deadline is required'],
    },
    instructions: {
      type: String,
      default: '',
      trim: true,
    },
    examType: {
      type: String,
      enum: ['midterm', 'final', 'internal', 'practical'],
      default: 'final',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

examSchema.index({ department: 1, semester: 1 });
examSchema.index({ registrationDeadline: 1 });
examSchema.index({ subject: 1, department: 1 });

export default mongoose.model('Exam', examSchema);
