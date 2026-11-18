import { z } from 'zod';

/**
 * Normalizes Indian phone numbers:
 * Strips formatting symbols (+, -, spaces, parentheses),
 * and removes leading country code 91 or trunk 0 if followed by a 10-digit mobile.
 */
export const normalizePhone = (val: string): string => {
  let cleaned = val.replace(/[\s\-\+\(\)]/g, '');
  if (cleaned.length === 12 && cleaned.startsWith('91')) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.length === 11 && cleaned.startsWith('0')) {
    cleaned = cleaned.slice(1);
  }
  return cleaned;
};

const optionalMeasurementNumber = z
  .union([z.number(), z.string()])
  .optional()
  .transform((val) => {
    if (val === undefined || val === null || val === '') return undefined;
    const num = typeof val === 'number' ? val : parseFloat(val);
    return isNaN(num) ? undefined : num;
  });

export const blouseMeasurementSchema = z.object({
  length: optionalMeasurementNumber,
  chest: optionalMeasurementNumber,
  waist: optionalMeasurementNumber,
  shoulder: optionalMeasurementNumber,
  sleeveLength: optionalMeasurementNumber,
  sleeveRound: optionalMeasurementNumber,
  frontNeck: optionalMeasurementNumber,
  backNeck: optionalMeasurementNumber,
  armHole: optionalMeasurementNumber,
  apexPoint: optionalMeasurementNumber,
  notes: z.string().trim().optional(),
});

export const churidarMeasurementSchema = z.object({
  topLength: optionalMeasurementNumber,
  chest: optionalMeasurementNumber,
  waist: optionalMeasurementNumber,
  hip: optionalMeasurementNumber,
  shoulder: optionalMeasurementNumber,
  sleeveLength: optionalMeasurementNumber,
  sleeveRound: optionalMeasurementNumber,
  bottomLength: optionalMeasurementNumber,
  bottomWaist: optionalMeasurementNumber,
  ankleRound: optionalMeasurementNumber,
  notes: z.string().trim().optional(),
});

export const createCustomerSchema = z.object({
  name: z
    .string({ required_error: 'Please enter the customer name.' })
    .trim()
    .min(2, 'Customer name must be at least 2 characters long.'),
  phone: z
    .string({ required_error: 'Please enter the customer mobile number.' })
    .trim()
    .transform(normalizePhone)
    .refine(
      (val) => val.length === 10,
      'Please enter a valid 10-digit mobile number.'
    ),
  address: z.string().trim().optional(),
  notes: z.string().trim().optional(),
  measurements: z
    .object({
      blouse: blouseMeasurementSchema.optional(),
      churidar: churidarMeasurementSchema.optional(),
      generalNotes: z.string().trim().optional(),
    })
    .optional(),
});

export const updateCustomerSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').optional(),
  phone: z
    .string()
    .trim()
    .transform(normalizePhone)
    .refine(
      (val) => val.length === 10,
      'Please enter a valid 10-digit mobile number.'
    )
    .optional(),
  address: z.string().trim().optional(),
  notes: z.string().trim().optional(),
});

export const updateMeasurementsSchema = z.object({
  blouse: blouseMeasurementSchema.optional(),
  churidar: churidarMeasurementSchema.optional(),
  generalNotes: z.string().trim().optional(),
});

export type CreateCustomerInput = z.infer<typeof createCustomerSchema>;
export type UpdateCustomerInput = z.infer<typeof updateCustomerSchema>;
export type UpdateMeasurementsInput = z.infer<typeof updateMeasurementsSchema>;
