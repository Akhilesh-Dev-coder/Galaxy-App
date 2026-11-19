import { z } from 'zod';

export const garmentTypeEnum = z.enum([
  'blouse',
  'churidar',
  'custom_dress',
  'kurti',
  'alteration',
  'other',
]);

export const orderStatusEnum = z.enum([
  'new_order',
  'measurements_taken',
  'stitching_in_progress',
  'ready_for_collection',
  'delivered',
]);

export const paymentMethodEnum = z.enum(['cash', 'upi', 'card']);

export const createStitchingOrderSchema = z.object({
  customerId: z.string({ required_error: 'Please select a customer.' }),
  garmentType: garmentTypeEnum,
  quantity: z
    .number()
    .int()
    .min(1, 'Quantity must be at least 1.')
    .default(1),
  stitchingCharge: z
    .number({ required_error: 'Please enter the stitching charge.' })
    .min(0, 'Stitching charge cannot be negative.'),
  expectedDeliveryDate: z
    .string({ required_error: 'Please choose an expected delivery date.' })
    .refine((val) => !isNaN(Date.parse(val)), 'Please enter a valid date.'),
  fabricDetails: z.string().trim().optional().default(''),
  designNotes: z.string().trim().optional().default(''),
  advancePayment: z
    .number()
    .min(0, 'Advance payment cannot be negative.')
    .optional()
    .default(0),
  paymentMethod: paymentMethodEnum.optional().default('cash'),
  measurements: z.record(z.any()).optional().default({}),
});

export const updateOrderStatusSchema = z.object({
  status: orderStatusEnum,
});

export const recordOrderPaymentSchema = z.object({
  amount: z
    .number({ required_error: 'Please enter the payment amount.' })
    .min(1, 'Payment amount must be greater than zero.'),
  paymentMethod: paymentMethodEnum.optional().default('cash'),
  notes: z.string().trim().optional().default(''),
  markDelivered: z.boolean().optional().default(false),
});

export const rescheduleOrderSchema = z.object({
  expectedDeliveryDate: z
    .string({ required_error: 'Please choose an expected delivery date.' })
    .refine((val) => !isNaN(Date.parse(val)), 'Please enter a valid date.'),
  notes: z.string().trim().optional().default(''),
});

export type CreateStitchingOrderInput = z.infer<typeof createStitchingOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof updateOrderStatusSchema>;
export type RecordOrderPaymentInput = z.infer<typeof recordOrderPaymentSchema>;
export type RescheduleOrderInput = z.infer<typeof rescheduleOrderSchema>;
