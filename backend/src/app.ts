import express, { Application, Request, Response } from 'express';
import cors from 'cors';
import { env } from './config/env';
import apiRouter from './routes';
import { errorHandler } from './middleware/error.middleware';

export const createApp = (): Application => {
  const app: Application = express();

  // Basic security and parsing middleware
  app.use(
    cors({
      origin: env.CORS_ORIGIN === '*' ? true : env.CORS_ORIGIN,
      credentials: true,
    })
  );
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true }));

  // Root welcome route
  app.get('/', (_req: Request, res: Response) => {
    res.status(200).json({
      name: 'Galaxy Boutique Manager API',
      version: '1.0.0',
      status: 'Active',
      docs: '/api/health',
    });
  });

  // Mount API endpoints
  app.use('/api', apiRouter);

  // 404 Handler for undefined routes
  app.use((req: Request, res: Response) => {
    res.status(404).json({
      success: false,
      message: `The requested endpoint '${req.originalUrl}' does not exist on this server.`,
    });
  });

  // Global Error Handler (must be registered last)
  app.use(errorHandler);

  return app;
};
