import 'dotenv/config';
import app from './app.js';
import { connectDB } from './config/db.js';

const PORT = Number(process.env.PORT) || 5000;

async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => {
      console.log(`CampusFind server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start CampusFind server:', err.message);
    process.exit(1);
  }
}

startServer();
