import { Router, Request, Response } from 'express';
import { isDBConnected } from '../config/db';

const router = Router();

router.get('/', (_req: Request, res: Response) => {
  const dbConnected = isDBConnected();

  res.status(200).json({
    success: true,
    message: 'Boutique Manager API is running smoothly',
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    database: {
      status: dbConnected ? 'connected' : 'disconnected',
      isReady: dbConnected,
    },
  });
});

export const healthRoutes = router;
