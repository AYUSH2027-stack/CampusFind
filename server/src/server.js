import 'dotenv/config';
import app from './app.js';

const PORT = Number(process.env.PORT) || 5000;

// Phase 1 entrypoint; MongoDB connection will be added in Phase 2 before listening.
app.listen(PORT, () => {
  console.log(`CampusFind server listening on http://localhost:${PORT}`);
});
