import { createApp } from './app';
import { connectDB } from './config/db';
import { env } from './config/env';

const startServer = async () => {
  const app = createApp();

  // Attempt to connect to MongoDB
  const dbConnected = await connectDB();
  if (!dbConnected) {
    console.warn(
      '⚠️ Notice: Server started, but MongoDB is not connected. Update MONGO_URI in .env with your MongoDB Atlas or local connection string.'
    );
  }

  const server = app.listen(env.PORT, () => {
    console.log(`🚀 Boutique Manager Backend running on http://localhost:${env.PORT}`);
    console.log(`🔍 Health check: http://localhost:${env.PORT}/api/health`);
    console.log(`🌍 Environment: ${env.NODE_ENV}`);
  });

  // Graceful shutdown handling
  const shutdown = async (signal: string) => {
    console.log(`\n🛑 Received ${signal}. Gracefully shutting down...`);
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
