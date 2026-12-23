/**
 * Smart IoT Garden - Backend API Server
 * Node.js + Express + TypeScript
 */

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import 'express-async-errors';
import rateLimit from 'express-rate-limit';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet());
app.use(cors());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
});
app.use(limiter);

// Body parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', timestamp: new Date().toISOString() });
});

// API routes (to be implemented)
app.get('/api/v1', (_req, res) => {
  res.json({
    message: 'Smart IoT Garden API v1',
    version: '0.1.0',
    endpoints: {
      growboxes: '/api/v1/growboxes',
      rules: '/api/v1/rules',
      sensors: '/api/v1/sensors',
      commands: '/api/v1/commands',
    },
  });
});

// Error handling middleware
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message,
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Smart IoT Garden Backend API listening on port ${PORT}`);
  console.log(`📊 Dashboard: http://localhost:3001`);
  console.log(`📡 MQTT Broker: localhost:1883`);
});

export default app;
