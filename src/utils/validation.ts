import * as z from 'zod/mini';
import { enquiryServices } from './constants';

const required = (message: string, max: number) =>
  z.string().check(z.trim(), z.minLength(1, message), z.maxLength(max, `Please keep this under ${max} characters.`));

const optional = (max: number) => z.string().check(z.trim(), z.maxLength(max, `Please keep this under ${max} characters.`));

const email = z
  .string()
  .check(z.trim(), z.minLength(1, 'Enter your business email.'), z.email('Enter an email address like name@company.com.'));

export const contactSchema = z.object({
  name: required('Enter your name.', 120),
  company: optional(160),
  email,
  phone: z
    .string()
    .check(z.trim(), z.regex(/^$|^[+()\d\s.-]{7,24}$/, 'Enter a phone number using digits, spaces and + only.')),
  service: z.string().check(z.refine((value) => enquiryServices.includes(value), 'Choose what you need help with.')),
  message: optional(4000),
});

export const intakeSchema = z.object({
  priority: required('Choose the area closest to your priority.', 120),
  challenge: required('Describe the challenge in a sentence or two.', 2000),
  outcome: required('Choose the outcome that matters most.', 120),
  timeframe: required('Choose a starting timeframe.', 60),
  name: required('Enter your full name.', 120),
  email,
  company: optional(160),
});

export type ContactValues = z.infer<typeof contactSchema>;
export type IntakeValues = z.infer<typeof intakeSchema>;
