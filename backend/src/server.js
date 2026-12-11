import { app, ensureDatabaseReady } from './app.js';
import { startScheduler } from './services/schedulerService.js';

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    await ensureDatabaseReady();
    startScheduler();
    app.listen(PORT, () => {
      console.log(`PostPilot API server listening on http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error('Failed to start PostPilot backend:', err.message);
    process.exit(1);
  }
}

startServer();
