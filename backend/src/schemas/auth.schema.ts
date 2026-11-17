import { z } from 'zod';

// Phone number regex: 10 digits (optionally prefixed with +91 or 0)
const phoneRegex = /^(\+91[\-\s]?)?[0]?(91)?[6789]\d{9}$/;

export const registerSchema = z.object({
  name: z
    .string({ required_error: 'Please enter your name.' })
    .trim()
    .min(2, 'Name must be at least 2 characters long.'),
  phone: z
    .string({ required_error: 'Please enter your mobile phone number.' })
    .trim()
    .transform((val) => val.replace(/[\s\-\+]/g, ''))
    .refine(
      (val) => val.length >= 10 && val.length <= 13,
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
    .string({ required_error: 'Please enter your mobile phone number.' })
    .trim()
    .transform((val) => val.replace(/[\s\-\+]/g, '')),
  password: z
    .string({ required_error: 'Please enter your password.' })
    .min(1, 'Please enter your password.'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
