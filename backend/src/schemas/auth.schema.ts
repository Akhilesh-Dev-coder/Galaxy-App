import { z } from 'zod';

// Normalizes Indian phone numbers (+91 / 0 / formatting symbols)
export const normalizePhone = (val: string): string => {
  let cleaned = val.replace(/[\s\-\+\(\)]/g, '');
  if (cleaned.length === 12 && cleaned.startsWith('91')) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.length === 11 && cleaned.startsWith('0')) {
    cleaned = cleaned.slice(1);
  }
  return cleaned;
};

export const registerSchema = z.object({
  name: z
    .string({ required_error: 'Please enter your name.' })
    .trim()
    .min(2, 'Name must be at least 2 characters long.'),
  phone: z
    .string({ required_error: 'Please enter your mobile phone number.' })
    .trim()
    .transform(normalizePhone)
    .refine(
      (val) => val.length === 10,
      'Please enter a valid 10-digit mobile number.'
    ),
  password: z
    .string({ required_error: 'Please enter a password.' })
    .min(6, 'Password must be at least 6 characters long.'),
  businessName: z
    .string()
    .trim()
    .max(100)
    .optional()
    .default('My Boutique'),
});

export const loginSchema = z.object({
  phone: z
    .string({ required_error: 'Please enter your username or mobile number.' })
    .trim()
    .min(1, 'Please enter your username or mobile number.'),
  password: z
    .string({ required_error: 'Please enter your password.' })
    .min(1, 'Please enter your password.'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
