import { Router } from 'express';
import {
  createCustomer,
  getCustomers,
  getCustomerById,
  updateCustomer,
  updateMeasurements,
} from '../controllers/customer.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createCustomerSchema,
  updateCustomerSchema,
  updateMeasurementsSchema,
} from '../schemas/customer.schema';

const router = Router();

// All customer routes require boutique owner authentication
router.use(requireAuth);

router.post('/', validate(createCustomerSchema), createCustomer);
router.get('/', getCustomers);
router.get('/:id', getCustomerById);
router.put('/:id', validate(updateCustomerSchema), updateCustomer);
router.put('/:id/measurements', validate(updateMeasurementsSchema), updateMeasurements);

export const customerRoutes = router;
