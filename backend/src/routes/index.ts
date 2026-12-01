import { Router } from 'express';
import { healthRoutes } from './health.routes';
import { authRoutes } from './auth.routes';
import { customerRoutes } from './customer.routes';
import { stitchingOrderRoutes } from './stitchingOrder.routes';
import { productRoutes } from './product.routes';

const apiRouter = Router();

// Health check endpoint
apiRouter.use('/health', healthRoutes);

// Authentication endpoints
apiRouter.use('/auth', authRoutes);

// Customer management endpoints
apiRouter.use('/customers', customerRoutes);

// Stitching orders endpoints
apiRouter.use('/stitching-orders', stitchingOrderRoutes);

// Ready-made inventory products endpoints
apiRouter.use('/products', productRoutes);

export default apiRouter;
