import { NextRequest } from 'next/server';
import { prisma } from '@/lib/db';
import { getSettings } from '@/lib/store';
import { whatsAppUrl } from '@/lib/whatsapp';
import { bookingSchema } from '@/lib/validation';
import {
  sameOrigin,
  jsonError,
  clientFingerprint,
  consumeRateLimit,
  readJsonBody,
  RequestInputError,
  validationError,
} from '@/lib/security';
export const runtime = 'nodejs';
export async function POST(req: NextRequest) {
  if (!sameOrigin(req)) return jsonError('Invalid origin', 403);
  if (!(req.headers.get('content-type') || '').includes('application/json'))
    return jsonError('Expected JSON', 415);
  if (Number(req.headers.get('content-length') || 0) > 5000)
    return jsonError('Payload too large', 413);
  try {
    if (!(await consumeRateLimit(`booking:${clientFingerprint(req)}`, 8, 3600)))
      return jsonError(
        'Too many enquiries from this device. Please call or WhatsApp us directly.',
        429,
      );
    const parsed = bookingSchema.safeParse(await readJsonBody(req, 5000));
    if (!parsed.success)
      return validationError(parsed.error, 'Please check the highlighted details.');
    const { carId, customerName, customerPhone, pickupLocation, pickupDate, returnDate, notes } =
      parsed.data;
    const [car, settings] = await Promise.all([
      prisma.car.findUnique({ where: { id: carId } }),
      getSettings(),
    ]);
    if (!car || !car.published || !car.available)
      return jsonError(
        'This car is not taking enquiries right now. Please choose another car or contact us.',
        404,
      );
    let url: string;
    try {
      // Build the link before saving, so a bad WhatsApp setting never leaves an orphan lead.
      url = whatsAppUrl(settings.whatsappNumber, car, {
        customerName,
        customerPhone,
        pickupLocation,
        pickupDate: pickupDate || undefined,
        returnDate: returnDate || undefined,
        notes,
      });
    } catch {
      console.error('Booking intent failed: invalid WhatsApp number in settings');
      return jsonError('Online enquiries are unavailable right now. Please call us instead.', 503);
    }
    await prisma.bookingIntent.create({
      data: {
        carId,
        customerName,
        customerPhone,
        pickupLocation,
        notes,
        pickupDate: pickupDate ? new Date(pickupDate) : null,
        returnDate: returnDate ? new Date(returnDate) : null,
      },
    });
    return Response.json({ url }, { headers: { 'Cache-Control': 'no-store' } });
  } catch (error) {
    if (error instanceof RequestInputError) return jsonError(error.message, error.status);
    console.error('Booking intent failed');
    return jsonError('We could not save your enquiry. Please try again or call us.', 500);
  }
}
