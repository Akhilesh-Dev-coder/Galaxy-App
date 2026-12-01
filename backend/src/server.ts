import { createApp } from './app';
import { connectDB, closeDB } from './config/db';
import { env } from './config/env';
import { seedDefaultUser } from './controllers/auth.controller';

const startServer = async () => {
  const app = createApp();

  // Attempt to connect to MongoDB (or launch persistent embedded database)
  await connectDB();
  await seedDefaultUser();

  const server = app.listen(env.PORT, '0.0.0.0', () => {
    console.log(`🚀 Boutique Manager Backend running on http://0.0.0.0:${env.PORT}`);
    console.log(`🔍 Health check: http://localhost:${env.PORT}/api/health`);
    console.log(`🌍 Environment: ${env.NODE_ENV}`);
  });

  // Graceful shutdown handling
  const shutdown = async (signal: string) => {
    console.log(`\n🛑 Received ${signal}. Gracefully shutting down...`);
    await closeDB();
    server.close(() => {
      console.log('🚪 HTTP server closed.');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
};

startServer().catch((err) => {
  console.error('Fatal startup error:', err);
  process.exit(1);
});
