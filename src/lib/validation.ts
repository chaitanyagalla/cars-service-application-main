// Shared by the browser forms and the API routes, so both show the same messages.
// Keep this file free of server-only imports (Prisma, bcrypt, node:*).
import { z } from 'zod';
import { passwordRuleMessage, validNewPassword } from './password-rules';
import { formatLocationName } from './location-names';

const tooLong = (max: number) => `Use ${max.toLocaleString('en-IN')} characters or fewer.`;
/** Required text. `missing` is shown when the field is blank. */
const text = (missing: string, max = 255, min = 1) =>
  z
    .string({ error: missing })
    .trim()
    .min(1, missing)
    .min(min, `Use at least ${min} characters.`)
    .max(max, tooLong(max));
const optional = (max = 255) =>
  z.string({ error: 'Enter text, or leave this blank.' }).trim().max(max, tooLong(max)).default('');
const bool = z.boolean({ error: 'Choose yes or no.' });
const MAX_AMOUNT = 10_000_000;
/** Whole rupees. `missing` is shown for a blank or non-numeric value. */
const amount = (missing: string, min = 0) =>
  z
    .number({ error: missing })
    .int('Use whole rupees, without paise.')
    .min(min, min === 0 ? 'The amount cannot be negative.' : `Enter at least ₹${min}.`)
    .max(MAX_AMOUNT, `Enter ₹${MAX_AMOUNT.toLocaleString('en-IN')} or less.`);
const count = (missing: string, min: number, max: number, range: string) =>
  z
    .number({ error: missing })
    .int('Use a whole number, without decimals.')
    .min(min, range)
    .max(max, range);
const image = z
  .string({ error: 'Choose a photo.' })
  .max(2048, 'This photo link is too long.')
  .refine(
    (v) => (v.startsWith('/cars/') && !v.includes('..')) || /^https:\/\/[^\s@]+$/i.test(v),
    'Use an uploaded photo or an https:// image link.',
  );
const email = (missing: string) =>
  z
    .string({ error: missing })
    .trim()
    .toLowerCase()
    .min(1, missing)
    .pipe(z.email('Enter a valid email address, such as name@example.com.').max(255, tooLong(255)));

export const carCategories = ['HATCHBACK', 'SEDAN', 'MPV', 'SUV'] as const;
export const carSchema = z.object({
  name: text('Enter the car name.', 120, 2),
  category: z.enum(carCategories, { error: 'Choose a category.' }),
  description: optional(4000),
  seats: count('Enter the number of seats.', 1, 20, 'Enter between 1 and 20 seats.'),
  fuel: text('Enter the fuel type, such as Petrol.', 50),
  transmission: text('Enter the transmission, such as Manual.', 50),
  mileage: optional(50),
  bootSpace: optional(50),
  engine: optional(80),
  imageUrl: image,
  gallery: z
    .array(image, { error: 'The gallery could not be read. Reopen the car and try again.' })
    .max(15, 'Use 15 gallery photos or fewer.'),
  price12h: amount('Enter the 12-hour price, or 0 if you do not offer it.'),
  priceDay: amount('Enter the 24-hour price.', 1),
  price3Days: amount('Enter the 3-day price, or 0 if you do not offer it.'),
  priceWeek: amount('Enter the weekly price, or 0 if you do not offer it.'),
  extraKmRate: amount('Enter the extra km charge, or 0.'),
  extraHourRate: amount('Enter the extra hour charge, or 0.'),
  includedKm: count('Enter the included km, or 0.', 0, 1_000_000, 'Enter 0 to 10,00,000 km.'),
  deposit: amount('Enter the security deposit, or 0 to share it with the quote.'),
  featured: bool,
  available: bool,
  published: bool,
  sortOrder: count('Enter a sort order, such as 0.', 0, 1_000_000, 'Enter 0 to 10,00,000.'),
});
export const locationSchema = z.object({
  name: z
    .string({ error: 'Enter the area name.' })
    .transform(formatLocationName)
    .pipe(text('Enter the area name.', 100, 2)),
  subtitle: optional(100),
  description: optional(500),
  active: bool,
  // Stored from 0; the admin form shows it from 1.
  sortOrder: count(
    'Enter a display position, such as 1.',
    0,
    1_000_000,
    'Display position must be 1 or higher.',
  ).optional(),
});
export const faqSchema = z.object({
  question: text('Enter the question.', 250, 3),
  answer: text('Enter the answer.', 3000),
  published: bool,
  sortOrder: count('Enter a display order, such as 0.', 0, 1_000_000, 'Enter 0 to 10,00,000.'),
});
export const testimonialSchema = z.object({
  name: text('Enter the customer’s name.', 100),
  area: optional(150),
  carName: optional(100),
  text: text('Enter the review text.', 2000),
  rating: count('Enter a rating from 1 to 5.', 1, 5, 'Enter a rating from 1 to 5.'),
  verified: bool,
  published: bool,
});
const digitsOnly = (value: string) => value.replace(/[\s().-]/g, '').replace(/^\+/, '');
export const settingSchema = z.object({
  businessName: text('Enter the business name.', 100, 2),
  // Stored as digits with the country code, the format wa.me links need.
  whatsappNumber: z
    .string({ error: 'Enter the WhatsApp number.' })
    .trim()
    .min(1, 'Enter the WhatsApp number.')
    .transform(digitsOnly)
    .pipe(
      z
        .string()
        .regex(/^\d+$/, 'Use digits only, such as 918897704291.')
        .regex(
          /^[1-9]\d{10,14}$/,
          'Include the country code with no leading 0, such as 918897704291 (91 for India).',
        ),
    ),
  phoneNumber: z
    .string({ error: 'Enter the phone number to display.' })
    .trim()
    .min(1, 'Enter the phone number to display.')
    .max(30, tooLong(30))
    .regex(/^\+?[\d\s()-]+$/, 'Use digits, spaces, +, - or brackets only.')
    .refine((v) => {
      const digits = v.replace(/\D/g, '').length;
      return digits >= 10 && digits <= 15;
    }, 'Enter a full phone number, such as +91 88977 04291.'),
  contactEmail: email('Enter the contact email.'),
  address: text('Enter the office address.', 300, 5),
  mapsUrl: z
    .string({ error: 'Enter the Google Maps link.' })
    .trim()
    .min(1, 'Enter the Google Maps link.')
    .max(2048, 'This link is too long.')
    .pipe(
      z
        .url('Enter a full link, such as https://maps.app.goo.gl/…')
        .refine((v) => v.startsWith('https://'), 'The link must start with https://'),
    ),
  headline: text('Enter the hero headline.', 120, 3),
  description: text('Enter the business description.', 500, 10),
});

/**
 * Returns the number in +<country><number> form, or null when it is not a phone number we can
 * call back. Indian mobiles may be typed with or without +91/91/0; other countries need a +.
 */
export function normalizeCustomerPhone(value: string): string | null {
  const compact = value.trim().replace(/[\s().-]/g, '');
  if (!/^(\+|00)?\d+$/.test(compact)) return null;
  const international = compact.startsWith('+') || compact.startsWith('00');
  const digits = compact.replace(/^(\+|00)/, '');
  const indian = digits.match(/^(?:91|0)?([6-9]\d{9})$/);
  if (indian && (!international || digits.startsWith('91'))) return `+91${indian[1]}`;
  if (international && !digits.startsWith('91') && /^[1-9]\d{7,14}$/.test(digits))
    return `+${digits}`;
  return null;
}
// Allows for a slow submit after picking "now", and for small clock differences.
export const PICKUP_GRACE_MS = 5 * 60_000;
const YEAR_MS = 365 * 86_400_000;
const optionalDate = z.iso
  .datetime({ error: 'Choose a valid date and time.' })
  .nullable()
  .default(null);
export const bookingSchema = z
  .object({
    carId: z.string({ error: 'Choose a car.' }).trim().min(1, 'Choose a car.').max(60),
    customerName: z
      .string({ error: 'Enter your name.' })
      .trim()
      .min(1, 'Enter your name.')
      .min(2, 'Enter your full name.')
      .max(100, tooLong(100))
      .regex(
        /^[\p{L}\p{M}][\p{L}\p{M} .'-]*$/u,
        'Use letters only, such as Ravi Kumar. Dots, hyphens and apostrophes are fine.',
      ),
    // A refine (not an issue raised inside the transform) keeps the date checks below running.
    customerPhone: z
      .string({ error: 'Enter your phone number.' })
      .trim()
      .min(1, 'Enter your phone number.')
      .refine(
        (v) => normalizeCustomerPhone(v) !== null,
        'Enter a valid 10-digit mobile number, such as 98765 43210.',
      )
      .transform((v) => normalizeCustomerPhone(v) as string),
    pickupLocation: z
      .string({ error: 'Enter your pickup area.' })
      .trim()
      .min(1, 'Enter your pickup area.')
      .min(2, 'Enter your pickup area, such as Gachibowli.')
      .max(120, tooLong(120))
      .regex(/\p{L}/u, 'Enter your pickup area, such as Gachibowli.'),
    pickupDate: optionalDate,
    returnDate: optionalDate,
    notes: optional(500),
  })
  .superRefine((v, ctx) => {
    // Runs even when other fields are invalid, so every date problem shows on the first try.
    const hasPickup = v.pickupDate != null;
    const hasReturn = v.returnDate != null;
    if (hasPickup && !hasReturn)
      ctx.addIssue({
        code: 'custom',
        path: ['returnDate'],
        message: 'Add a return date and time too, or clear the pickup date.',
      });
    if (hasReturn && !hasPickup)
      ctx.addIssue({
        code: 'custom',
        path: ['pickupDate'],
        message: 'Add a pickup date and time too, or clear the return date.',
      });
    const pickup = typeof v.pickupDate === 'string' ? Date.parse(v.pickupDate) : NaN;
    const drop = typeof v.returnDate === 'string' ? Date.parse(v.returnDate) : NaN;
    const now = Date.now();
    if (Number.isFinite(pickup)) {
      if (pickup < now - PICKUP_GRACE_MS)
        ctx.addIssue({
          code: 'custom',
          path: ['pickupDate'],
          message: 'This time has already passed. Choose a later pickup time.',
        });
      else if (pickup > now + YEAR_MS)
        ctx.addIssue({
          code: 'custom',
          path: ['pickupDate'],
          message: 'Choose a pickup within the next 12 months.',
        });
    }
    if (Number.isFinite(pickup) && Number.isFinite(drop)) {
      if (drop <= pickup)
        ctx.addIssue({
          code: 'custom',
          path: ['returnDate'],
          message: 'Return must be after the pickup time.',
        });
      else if (drop - pickup > YEAR_MS)
        ctx.addIssue({
          code: 'custom',
          path: ['returnDate'],
          message: 'Return must be within 12 months of pickup.',
        });
    }
  });
export const loginSchema = z.object({
  email: email('Enter your email address.'),
  password: z
    .string({ error: 'Enter your password.' })
    .min(1, 'Enter your password.')
    .max(128, 'Passwords are at most 128 characters.'),
});
const newPassword = z
  .string({ error: 'Enter a password.' })
  .min(1, 'Enter a password.')
  .refine(validNewPassword, passwordRuleMessage);
const staffFields = {
  name: text('Enter the staff member’s name.', 100, 2),
  email: email('Enter an email address.'),
  role: z.literal('ADMIN').default('ADMIN'),
  active: bool,
};
export const userCreateSchema = z.object({ ...staffFields, password: newPassword });
export const userUpdateSchema = z.object({
  ...staffFields,
  // Blank keeps the current password.
  password: z
    .string({ error: 'Enter a password, or leave this blank.' })
    .optional()
    .refine((v) => !v || validNewPassword(v), passwordRuleMessage),
});
export const statusSchema = z.object({
  status: z.enum(['NEW', 'CONTACTED', 'CONFIRMED', 'COMPLETED', 'CLOSED', 'CANCELLED'], {
    error: 'Choose a lead status.',
  }),
});
/** Schemas the admin editor checks before sending, keyed like the API resources. */
export const adminFormSchemas = {
  cars: carSchema,
  locations: locationSchema,
  faqs: faqSchema,
  testimonials: testimonialSchema,
  settings: settingSchema,
  bookings: statusSchema,
};
