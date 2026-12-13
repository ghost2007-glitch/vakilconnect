import { z } from 'zod';

const passwordSchema = z
  .string({ message: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(128, 'Password cannot exceed 128 characters')
  .regex(/[a-zA-Z]/, 'Password must contain at least one letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

export const registerSchema = z
  .object({
    name: z
      .string({ message: 'Full name is required' })
      .trim()
      .min(2, 'Full name must be at least 2 characters')
      .max(100, 'Full name cannot exceed 100 characters'),
    email: z
      .string({ message: 'Email is required' })
      .trim()
      .max(254, 'Email address is too long')
      .email('Please provide a valid email address')
      .transform((val) => val.toLowerCase()),
    password: passwordSchema,
    role: z.enum(['client', 'lawyer'], {
      message: 'Role must be either "client" or "lawyer"',
    }),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z
      .string({ message: 'Email is required' })
      .trim()
      .max(254, 'Email address is too long')
      .email('Please provide a valid email address')
      .transform((val) => val.toLowerCase()),
    password: z
      .string({ message: 'Password is required' })
      .min(1, 'Password is required')
      .max(128, 'Password cannot exceed 128 characters'),
  })
  .strict();

export const createBookingSchema = z
  .object({
    lawyerId: z.string().regex(/^[a-fA-F0-9]{24}$/, 'Invalid lawyer ID'),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format'),
    slot: z.string().trim().min(4).max(20),
    matterSummary: z.string().trim().max(500).optional().default(''),
  })
  .strict();

export const clientBookingUpdateSchema = z
  .object({
    action: z.enum(['cancel', 'reschedule']),
    date: z
      .string()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
      .optional(),
    slot: z.string().trim().min(4).max(20).optional(),
  })
  .strict();

export const lawyerRequestUpdateSchema = z
  .object({
    status: z.enum(['Confirmed', 'Declined']),
  })
  .strict();

export const lawyerProfileUpdateSchema = z
  .object({
    city: z.string().trim().min(2).max(80),
    courts: z.string().trim().min(2).max(300),
    languages: z.string().trim().min(2).max(200),
    about: z.string().trim().min(10).max(1500),
  })
  .strict();

export const lawyerAvailabilityUpdateSchema = z
  .object({
    weeklyAvailability: z
      .array(
        z
          .object({
            day: z.enum([
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
              'Sunday',
            ]),
            enabled: z.boolean(),
            hours: z.string().trim().min(3).max(40),
          })
          .strict()
      )
      .min(1)
      .max(7),
  })
  .strict();

export const adminVerificationUpdateSchema = z
  .object({
    verificationStatus: z.enum(['Pending', 'Verified', 'Rejected']),
  })
  .strict();
