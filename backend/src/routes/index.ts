import { Router } from 'express';
import { healthRoutes } from './health.routes';
import { authRoutes } from './auth.routes';

const apiRouter = Router();

// Health check endpoint
apiRouter.use('/health', healthRoutes);

// Authentication endpoints
apiRouter.use('/auth', authRoutes);

export default apiRouter;
