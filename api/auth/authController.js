import jwt from 'jsonwebtoken';
import { USE_SQLITE } from '../../lib/db.js';
import User from '../../models/User.js';
import { sqliteDb } from '../../lib/sqlite.js';

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'fallback-secret', {
    expiresIn: '7d',
  });
};

export const register = async (req, res, next) => {
  try {
    const { name, email, password, role = 'student' } = req.body;

    if (USE_SQLITE) {
      const existing = sqliteDb.findUserByEmail(email.toLowerCase());
      if (existing) {
        return res.status(400).json({ message: 'Email already registered.' });
      }
      const user = await sqliteDb.createUser({
        name,
        email: email.toLowerCase(),
        password,
        role: role === 'admin' ? 'student' : role,
      });
      const token = generateToken(user.id);
      return res.status(201).json({
        message: 'Registration successful',
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ message: 'Email already registered.' });
    }

    const user = await User.create({
      name,
      email: email.toLowerCase(),
      password,
      role: role === 'admin' ? 'student' : role,
    });

    const token = generateToken(user._id);
    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (USE_SQLITE) {
      const user = sqliteDb.findUserByEmail(email.toLowerCase());
      if (!user) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }
      const match = await sqliteDb.comparePassword(user, password);
      if (!match) {
        return res.status(401).json({ message: 'Invalid email or password.' });
      }
      const token = generateToken(user.id);
      return res.json({
        message: 'Login successful',
        token,
        user: { id: user.id, name: user.name, email: user.email, role: user.role },
      });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const match = await user.comparePassword(password);
    if (!match) {
      return res.status(401).json({ message: 'Invalid email or password.' });
    }

    const token = generateToken(user._id);
    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const id = req.user._id ?? req.user.id;
    res.json({
      user: {
        id,
        name: req.user.name,
        email: req.user.email,
        role: req.user.role,
      },
    });
  } catch (err) {
    next(err);
  }
};
