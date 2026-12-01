import { Router } from 'express';
import {
  createProduct,
  getProducts,
  getProductSummary,
  getProductById,
  updateProduct,
  adjustStock,
  deleteProduct,
} from '../controllers/product.controller';
import { requireAuth } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import {
  createProductSchema,
  updateProductSchema,
  adjustStockSchema,
} from '../schemas/product.schema';

const router = Router();

// All inventory product routes require authentication
router.use(requireAuth);

router.post('/', validate(createProductSchema), createProduct);
router.get('/', getProducts);
router.get('/summary', getProductSummary);
router.get('/:id', getProductById);
router.patch('/:id', validate(updateProductSchema), updateProduct);
router.patch('/:id/stock', validate(adjustStockSchema), adjustStock);
router.delete('/:id', deleteProduct);

export const productRoutes = router;
