import cors from 'cors';
import express from 'express';

const app = express();

const allowedOrigin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: allowedOrigin,
  })
);
app.use(express.json({ limit: '100kb' }));

// Phase 1 starter health check; full routes and DB status will be wired in Phase 2.
app.get('/api/v1/health', (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'ok',
      phase: 'scaffold',
    },
    message: 'CampusFind server scaffold is running',
  });
});

export default app;
