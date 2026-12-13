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
    slotStart: z
      .string({ message: 'slotStart is required' })
      .datetime({ message: 'slotStart must be a valid UTC ISO-8601 timestamp' }),
    matterSummary: z.string().trim().max(500).optional().default(''),
  })
  .strict();

export const clientBookingUpdateSchema = z
  .object({
    action: z.enum(['cancel', 'reschedule']),
    slotStart: z
      .string()
      .datetime({ message: 'slotStart must be a valid UTC ISO-8601 timestamp' })
      .optional(),
  })
  .strict();

export const lawyerRequestUpdateSchema = z
  .object({
    status: z.enum(['confirmed', 'completed', 'cancelled']),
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
    weeklySchedule: z
      .array(
        z
          .object({
            dayOfWeek: z.number().int().min(0).max(6),
            dayName: z.enum([
              'Sunday',
              'Monday',
              'Tuesday',
              'Wednesday',
              'Thursday',
              'Friday',
              'Saturday',
            ]),
            enabled: z.boolean(),
            startTime: z.string().regex(/^\d{2}:\d{2}$/, 'startTime must be HH:mm'),
            endTime: z.string().regex(/^\d{2}:\d{2}$/, 'endTime must be HH:mm'),
            slotDurationMinutes: z.number().int().min(15).max(120),
          })
          .strict()
      )
      .min(1)
      .max(7),
    exceptions: z
      .array(
        z
          .object({
            date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Exception date must be YYYY-MM-DD'),
            isDayOff: z.boolean().default(true),
            reason: z.string().trim().max(120).optional().default('Day off'),
          })
          .strict()
      )
      .max(60)
      .optional()
      .default([]),
  })
  .strict();

export const adminVerificationUpdateSchema = z
  .object({
    verificationStatus: z.enum(['Pending', 'Verified', 'Rejected']),
  })
  .strict();
