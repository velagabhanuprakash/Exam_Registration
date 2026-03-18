import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dbPath = path.join(__dirname, '..', 'data', 'exam_registration.db');

let db = null;

export function getSqliteDb() {
  if (!db) {
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    db = new Database(dbPath);
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        role TEXT DEFAULT 'student',
        createdAt TEXT DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS exams (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        examTitle TEXT NOT NULL,
        subject TEXT NOT NULL,
        department TEXT NOT NULL,
        semester TEXT NOT NULL,
        examDate TEXT NOT NULL,
        registrationDeadline TEXT NOT NULL,
        instructions TEXT DEFAULT '',
        examType TEXT DEFAULT 'final',
        isActive INTEGER DEFAULT 1,
        createdAt TEXT DEFAULT (datetime('now'))
      );
      CREATE TABLE IF NOT EXISTS registrations (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        studentId INTEGER NOT NULL,
        examId INTEGER NOT NULL,
        status TEXT DEFAULT 'pending',
        hallTicket TEXT DEFAULT '',
        createdAt TEXT DEFAULT (datetime('now')),
        UNIQUE(studentId, examId),
        FOREIGN KEY (studentId) REFERENCES users(id),
        FOREIGN KEY (examId) REFERENCES exams(id)
      );
      CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
      CREATE INDEX IF NOT EXISTS idx_registrations_student ON registrations(studentId);
      CREATE INDEX IF NOT EXISTS idx_registrations_exam ON registrations(examId);
    `);
  }
  return db;
}

export const sqliteDb = {
  async createUser({ name, email, password, role = 'student' }) {
    const hashed = await bcrypt.hash(password, 12);
    const d = getSqliteDb();
    const stmt = d.prepare(
      'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)'
    );
    const result = stmt.run(name, email.toLowerCase(), hashed, role);
    return { id: result.lastInsertRowid, name, email: email.toLowerCase(), role };
  },

  findUserByEmail(email) {
    return getSqliteDb()
      .prepare('SELECT * FROM users WHERE email = ?')
      .get(email.toLowerCase());
  },

  findUserById(id, includePassword = false) {
    const row = getSqliteDb()
      .prepare('SELECT * FROM users WHERE id = ?')
      .get(id);
    if (!row) return null;
    if (!includePassword) {
      const { password, ...rest } = row;
      return rest;
    }
    return row;
  },

  async comparePassword(user, candidatePassword) {
    return bcrypt.compare(candidatePassword, user.password);
  },

  getExams(filter = {}) {
    const d = getSqliteDb();
    let sql = 'SELECT * FROM exams WHERE isActive = 1';
    const params = [];
    if (filter.department) {
      sql += ' AND department = ?';
      params.push(filter.department);
    }
    if (filter.semester) {
      sql += ' AND semester = ?';
      params.push(filter.semester);
    }
    if (filter.subject) {
      sql += ' AND subject = ?';
      params.push(filter.subject);
    }
    if (filter.examType) {
      sql += ' AND examType = ?';
      params.push(filter.examType);
    }
    sql += " ORDER BY registrationDeadline ASC";
    const rows = params.length ? d.prepare(sql).all(...params) : d.prepare(sql).all();
    return rows.map(toExam);
  },

  getExamById(id) {
    const row = getSqliteDb().prepare('SELECT * FROM exams WHERE id = ?').get(id);
    return row ? toExam(row) : null;
  },

  createExam(data) {
    const d = getSqliteDb();
    const stmt = d.prepare(
      `INSERT INTO exams (examTitle, subject, department, semester, examDate, registrationDeadline, instructions, examType)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    );
    const r = stmt.run(
      data.examTitle,
      data.subject,
      data.department,
      data.semester,
      data.examDate,
      data.registrationDeadline,
      data.instructions || '',
      data.examType || 'final'
    );
    return this.getExamById(r.lastInsertRowid);
  },

  updateExam(id, data) {
    const exam = this.getExamById(id);
    if (!exam) return null;
    const d = getSqliteDb();
    const updates = [];
    const values = [];
    const fields = ['examTitle', 'subject', 'department', 'semester', 'examDate', 'registrationDeadline', 'instructions', 'examType'];
    for (const f of fields) {
      if (data[f] !== undefined) {
        updates.push(`${f} = ?`);
        values.push(f === 'examDate' || f === 'registrationDeadline' ? new Date(data[f]).toISOString() : data[f]);
      }
    }
    if (updates.length) {
      values.push(id);
      d.prepare(`UPDATE exams SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    }
    return this.getExamById(id);
  },

  deleteExam(id) {
    const r = getSqliteDb().prepare('DELETE FROM exams WHERE id = ?').run(id);
    return r.changes > 0;
  },

  createRegistration({ studentId, examId, hallTicket = '' }) {
    const d = getSqliteDb();
    const stmt = d.prepare(
      'INSERT INTO registrations (studentId, examId, hallTicket) VALUES (?, ?, ?)'
    );
    const r = stmt.run(studentId, examId, hallTicket);
    return this.getRegistrationById(r.lastInsertRowid);
  },

  getRegistrationById(id) {
    const row = getSqliteDb().prepare('SELECT * FROM registrations WHERE id = ?').get(id);
    return row ? this._populateRegistration(row) : null;
  },

  findRegistrationByStudentAndExam(studentId, examId) {
    const row = getSqliteDb()
      .prepare('SELECT * FROM registrations WHERE studentId = ? AND examId = ?')
      .get(studentId, examId);
    return row ? this._populateRegistration(row) : null;
  },

  getRegistrationsByStudent(studentId) {
    const rows = getSqliteDb()
      .prepare('SELECT * FROM registrations WHERE studentId = ? ORDER BY createdAt DESC')
      .all(studentId);
    return rows.map((r) => this._populateRegistration(r));
  },

  getAllRegistrations() {
    const rows = getSqliteDb()
      .prepare('SELECT * FROM registrations ORDER BY createdAt DESC')
      .all();
    return rows.map((r) => this._populateRegistration(r));
  },

  updateRegistration(id, data) {
    const reg = getSqliteDb().prepare('SELECT * FROM registrations WHERE id = ?').get(id);
    if (!reg) return null;
    const updates = [];
    const values = [];
    if (data.status !== undefined) {
      updates.push('status = ?');
      values.push(data.status);
    }
    if (data.hallTicket !== undefined) {
      updates.push('hallTicket = ?');
      values.push(data.hallTicket);
    }
    if (updates.length) {
      values.push(id);
      getSqliteDb().prepare(`UPDATE registrations SET ${updates.join(', ')} WHERE id = ?`).run(...values);
    }
    return this.getRegistrationById(id);
  },

  deleteRegistration(id) {
    const r = getSqliteDb().prepare('DELETE FROM registrations WHERE id = ?').run(id);
    return r.changes > 0;
  },

  _populateRegistration(row) {
    const exam = this.getExamById(row.examId);
    const student = this.findUserById(row.studentId);
    return {
      _id: row.id,
      id: row.id,
      student: student ? { _id: student.id, name: student.name, email: student.email } : null,
      exam: exam ? { _id: exam.id, ...exam } : null,
      status: row.status,
      hallTicket: row.hallTicket,
      createdAt: row.createdAt,
    };
  },

  getStats() {
    const d = getSqliteDb();
    const totalExams = d.prepare('SELECT COUNT(*) as c FROM exams WHERE isActive = 1').get().c;
    const totalRegistrations = d.prepare('SELECT COUNT(*) as c FROM registrations').get().c;
    const pendingRegistrations = d.prepare("SELECT COUNT(*) as c FROM registrations WHERE status = 'pending'").get().c;
    const approvedRegistrations = d.prepare("SELECT COUNT(*) as c FROM registrations WHERE status = 'approved'").get().c;
    return { totalExams, totalRegistrations, pendingRegistrations, approvedRegistrations };
  },
};

function toExam(row) {
  return {
    _id: row.id,
    id: row.id,
    examTitle: row.examTitle,
    subject: row.subject,
    department: row.department,
    semester: row.semester,
    examDate: row.examDate,
    registrationDeadline: row.registrationDeadline,
    instructions: row.instructions,
    examType: row.examType,
    isActive: row.isActive,
  };
}
