import { Router } from 'express';
import {
  createStitchingOrder,
  getStitchingOrders,
  getStitchingSummary,
  getStitchingOrderById,
  updateOrderStatus,
  recordOrderPayment,
  rescheduleOrder,
} from '../controllers/stitchingOrder.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createStitchingOrderSchema,
  updateOrderStatusSchema,
  recordOrderPaymentSchema,
  rescheduleOrderSchema,
} from '../schemas/stitchingOrder.schema';

const router = Router();

// All stitching routes require authentication
router.use(requireAuth);

router.post('/', validate(createStitchingOrderSchema), createStitchingOrder);
router.get('/', getStitchingOrders);
router.get('/summary', getStitchingSummary);
router.get('/:id', getStitchingOrderById);
router.patch('/:id/status', validate(updateOrderStatusSchema), updateOrderStatus);
router.patch('/:id/reschedule', validate(rescheduleOrderSchema), rescheduleOrder);
router.post('/:id/payment', validate(recordOrderPaymentSchema), recordOrderPayment);

export const stitchingOrderRoutes = router;
