import { describe, expect, it } from 'vitest';
import {
  bookingSchema,
  carSchema,
  locationSchema,
  normalizeCustomerPhone,
  settingSchema,
  testimonialSchema,
  userCreateSchema,
  userUpdateSchema,
} from '../src/lib/validation';
import { fieldErrorsFrom, parseFieldErrors, readApiError } from '../src/lib/form-errors';

const hour = 3_600_000;
const booking = (overrides: Record<string, unknown> = {}) => ({
  carId: 'car-1',
  customerName: 'Ravi Kumar',
  customerPhone: '98765 43210',
  pickupLocation: 'Gachibowli',
  pickupDate: null,
  returnDate: null,
  notes: '',
  ...overrides,
});
const errorsFor = (schema: { safeParse: (v: unknown) => any }, value: unknown) => {
  const result = schema.safeParse(value);
  return result.success ? {} : fieldErrorsFrom(result.error);
};

describe('customer phone numbers', () => {
  it.each([
    ['9876543210', '+919876543210'],
    ['98765 43210', '+919876543210'],
    ['+91 98765-43210', '+919876543210'],
    ['919876543210', '+919876543210'],
    ['09876543210', '+919876543210'],
    ['(+91) 98765 43210', '+919876543210'],
    ['+1 415 555 2671', '+14155552671'],
    ['0044 20 7946 0958', '+442079460958'],
  ])('accepts %j as %j', (input, expected) => {
    expect(normalizeCustomerPhone(input)).toBe(expected);
  });
  it.each([
    '----------',
    '((((((((((',
    '1234567890',
    '5876543210',
    '98765',
    '987654321012',
    '+91 5876543210',
    '98765abcde',
    '',
  ])('rejects %j', (input) => {
    expect(normalizeCustomerPhone(input)).toBeNull();
  });
});

describe('booking enquiry form', () => {
  it('accepts a minimal enquiry and stores the phone in one format', () => {
    const result = bookingSchema.safeParse(booking());
    expect(result.success).toBe(true);
    expect(result.data?.customerPhone).toBe('+919876543210');
  });
  it('reports a clear message for each invalid field', () => {
    expect(
      errorsFor(
        bookingSchema,
        booking({ customerName: 'R2D2', customerPhone: '----------', pickupLocation: '12' }),
      ),
    ).toEqual({
      customerName: expect.stringContaining('letters'),
      customerPhone: expect.stringContaining('10-digit'),
      pickupLocation: expect.stringContaining('pickup area'),
    });
    expect(errorsFor(bookingSchema, booking({ customerName: '' }))).toEqual({
      customerName: 'Enter your name.',
    });
  });
  it('requires both dates or neither', () => {
    const pickup = new Date(Date.now() + 24 * hour).toISOString();
    expect(errorsFor(bookingSchema, booking({ pickupDate: pickup }))).toEqual({
      returnDate: expect.stringContaining('return date'),
    });
    expect(errorsFor(bookingSchema, booking({ returnDate: pickup }))).toEqual({
      pickupDate: expect.stringContaining('pickup date'),
    });
  });
  it('checks the dates even when other fields are also wrong', () => {
    const pickup = new Date(Date.now() + 24 * hour).toISOString();
    const earlier = new Date(Date.now() + 2 * hour).toISOString();
    expect(
      errorsFor(
        bookingSchema,
        booking({ customerName: '', pickupDate: pickup, returnDate: earlier }),
      ),
    ).toEqual({
      customerName: 'Enter your name.',
      returnDate: 'Return must be after the pickup time.',
    });
  });
  it('rejects past, far-future and unreadable dates', () => {
    const past = new Date(Date.now() - hour).toISOString();
    const soon = new Date(Date.now() + 2 * hour).toISOString();
    const farAway = new Date(Date.now() + 400 * 24 * hour).toISOString();
    expect(errorsFor(bookingSchema, booking({ pickupDate: past, returnDate: soon }))).toEqual({
      pickupDate: expect.stringContaining('already passed'),
    });
    expect(
      errorsFor(bookingSchema, booking({ pickupDate: farAway, returnDate: farAway })),
    ).toMatchObject({ pickupDate: expect.stringContaining('12 months') });
    expect(
      errorsFor(bookingSchema, booking({ pickupDate: 'tomorrow', returnDate: soon })),
    ).toMatchObject({ pickupDate: 'Choose a valid date and time.' });
  });
  it('limits notes to 500 characters', () => {
    expect(errorsFor(bookingSchema, booking({ notes: 'x'.repeat(501) }))).toEqual({
      notes: 'Use 500 characters or fewer.',
    });
  });
});

describe('admin forms', () => {
  const car = {
    name: 'Swift',
    category: 'HATCHBACK',
    seats: 5,
    fuel: 'Petrol',
    transmission: 'Manual',
    imageUrl: '/cars/placeholder.svg',
    gallery: [],
    price12h: 0,
    priceDay: 1999,
    price3Days: 0,
    priceWeek: 0,
    extraKmRate: 6,
    extraHourRate: 200,
    includedKm: 350,
    deposit: 0,
    featured: false,
    available: true,
    published: true,
    sortOrder: 0,
  };
  it('explains car mistakes in plain words', () => {
    expect(
      errorsFor(carSchema, { ...car, priceDay: 0, fuel: '  ', seats: null, deposit: 12.5 }),
    ).toEqual({
      priceDay: 'Enter at least ₹1.',
      fuel: 'Enter the fuel type, such as Petrol.',
      seats: 'Enter the number of seats.',
      deposit: 'Use whole rupees, without paise.',
    });
    expect(errorsFor(carSchema, { ...car, priceDay: null })).toEqual({
      priceDay: 'Enter the 24-hour price.',
    });
  });
  it('shows area positions from 1 in messages', () => {
    expect(errorsFor(locationSchema, { name: 'Uppal', active: true, sortOrder: -1 })).toEqual({
      sortOrder: 'Display position must be 1 or higher.',
    });
  });
  it('requires whole-number testimonial ratings from 1 to 5', () => {
    const review = { name: 'Asha', text: 'Great car.', verified: false, published: false };
    expect(errorsFor(testimonialSchema, { ...review, rating: 4.5 })).toEqual({
      rating: 'Use a whole number, without decimals.',
    });
    expect(errorsFor(testimonialSchema, { ...review, rating: 6 })).toEqual({
      rating: 'Enter a rating from 1 to 5.',
    });
  });
  it('stores the WhatsApp number as digits with a country code', () => {
    const settings = {
      businessName: 'Luxury Self Drive Cars',
      whatsappNumber: '+91 88977 04291',
      phoneNumber: '+91 88977 04291',
      contactEmail: 'Owner@Example.com',
      address: 'Mansoorabad, Hyderabad',
      mapsUrl: 'https://maps.app.goo.gl/abc',
      headline: 'Freedom to drive.',
      description: 'Self-drive car rentals in Hyderabad.',
    };
    const result = settingSchema.safeParse(settings);
    expect(result.data).toMatchObject({
      whatsappNumber: '918897704291',
      contactEmail: 'owner@example.com',
    });
    for (const whatsappNumber of ['8897704291', '08897704291'])
      expect(errorsFor(settingSchema, { ...settings, whatsappNumber })).toEqual({
        whatsappNumber: expect.stringContaining('country code'),
      });
    expect(
      errorsFor(settingSchema, {
        ...settings,
        mapsUrl: 'http://maps.google.com',
        phoneNumber: '12',
      }),
    ).toEqual({
      mapsUrl: 'The link must start with https://',
      phoneNumber: expect.stringContaining('full phone number'),
    });
  });
  it('requires a password for new staff but lets edits keep the old one', () => {
    const staff = { name: 'Asha Rao', email: 'asha@example.com', active: true };
    expect(errorsFor(userCreateSchema, { ...staff, password: '' })).toEqual({
      password: 'Enter a password.',
    });
    expect(errorsFor(userCreateSchema, { ...staff, password: 'short' })).toEqual({
      password: expect.stringContaining('11 characters'),
    });
    expect(userUpdateSchema.safeParse({ ...staff, password: '' }).success).toBe(true);
    expect(userUpdateSchema.safeParse(staff).success).toBe(true);
    expect(
      errorsFor(userUpdateSchema, { ...staff, email: 'not-an-email', password: 'short' }),
    ).toEqual({
      email: expect.stringContaining('valid email'),
      password: expect.stringContaining('11 characters'),
    });
  });
});

describe('API error parsing', () => {
  it('reads field errors and falls back to a friendly status message', async () => {
    expect(
      await readApiError(
        Response.json(
          {
            error: 'Please check the highlighted details.',
            fieldErrors: { name: 'Enter it.', bad: 3 },
          },
          { status: 422 },
        ),
      ),
    ).toEqual({
      message: 'Please check the highlighted details.',
      fieldErrors: { name: 'Enter it.' },
    });
    expect(await readApiError(new Response('<html>Bad gateway</html>', { status: 502 }))).toEqual({
      message: expect.stringContaining('on our side'),
      fieldErrors: {},
    });
    expect(parseFieldErrors(['not', 'an', 'object'])).toEqual({});
  });
});
