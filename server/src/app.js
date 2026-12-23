import cors from 'cors';
import express from 'express';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import healthRoutes from './routes/healthRoutes.js';
import itemRoutes from './routes/itemRoutes.js';
import moderatorRoutes from './routes/moderatorRoutes.js';
import statsRoutes from './routes/statsRoutes.js';

const app = express();

const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: allowedOrigin,
  })
);
app.use(express.json({ limit: '100kb' }));

app.use('/api/v1/health', healthRoutes);
app.use('/api/v1/stats', statsRoutes);
app.use('/api/v1/items', itemRoutes);
app.use('/api/v1/moderator', moderatorRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

export default app;
