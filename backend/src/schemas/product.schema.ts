import { z } from 'zod';

export const productCategoryEnum = z.enum([
  'kurti',
  'saree',
  'dress',
  'nightwear',
  'bottoms',
  'dupatta',
  'accessory',
  'other',
]);

export const createProductSchema = z.object({
  name: z
    .string({ required_error: 'Please enter product name.' })
    .trim()
    .min(2, 'Name must be at least 2 characters.')
    .max(120, 'Name cannot exceed 120 characters.'),
  category: productCategoryEnum.default('kurti'),
  costPrice: z
    .number({ required_error: 'Please enter purchase cost.' })
    .min(0, 'Cost price cannot be negative.')
    .default(0),
  sellingPrice: z
    .number({ required_error: 'Please enter selling price.' })
    .min(1, 'Selling price must be at least ₹1.'),
  stockQuantity: z
    .number({ required_error: 'Please enter initial stock quantity.' })
    .int('Quantity must be a whole number.')
    .min(0, 'Stock cannot be negative.')
    .default(1),
  lowStockThreshold: z
    .number()
    .int()
    .min(0, 'Threshold cannot be negative.')
    .default(3),
  sizes: z
    .array(z.string().trim())
    .optional()
    .default(['Free Size']),
  color: z.string().trim().optional().default(''),
  fabric: z.string().trim().optional().default(''),
  description: z.string().trim().optional().default(''),
});

export const updateProductSchema = z.object({
  name: z.string().trim().min(2).max(120).optional(),
  category: productCategoryEnum.optional(),
  costPrice: z.number().min(0).optional(),
  sellingPrice: z.number().min(1).optional(),
  stockQuantity: z.number().int().min(0).optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
  sizes: z.array(z.string().trim()).optional(),
  color: z.string().trim().optional(),
  fabric: z.string().trim().optional(),
  description: z.string().trim().optional(),
  isActive: z.boolean().optional(),
});

export const adjustStockSchema = z.object({
  action: z.enum(['increment', 'decrement', 'set'], {
    required_error: 'Action must be increment, decrement, or set.',
  }),
  quantity: z
    .number({ required_error: 'Please specify the quantity adjustment.' })
    .int('Quantity must be a whole number.')
    .min(1, 'Quantity must be at least 1.'),
  reason: z.string().trim().optional().default('Manual stock adjustment'),
});

export type CreateProductInput = z.infer<typeof createProductSchema>;
export type UpdateProductInput = z.infer<typeof updateProductSchema>;
export type AdjustStockInput = z.infer<typeof adjustStockSchema>;
