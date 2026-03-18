import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import connectDB, { USE_SQLITE } from '../lib/db.js';
import routes from './routes/index.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: process.env.CORS_ORIGIN || true,
  credentials: true,
}));
app.use(express.json());

app.use('/api', routes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', db: USE_SQLITE ? 'sqlite' : 'mongodb', timestamp: new Date().toISOString() });
});

app.use(errorHandler);

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`API server running on http://localhost:${PORT}`);
    if (USE_SQLITE) console.log('Using SQLite database (no setup required)');
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
