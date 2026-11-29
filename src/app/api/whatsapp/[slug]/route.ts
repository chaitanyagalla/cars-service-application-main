import { NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSettings } from '@/lib/store';
import { whatsAppUrl } from '@/lib/whatsapp';
export const dynamic = 'force-dynamic';
const text = (body: string, status: number) =>
  new Response(body, {
    status,
    headers: { 'Cache-Control': 'no-store', 'Content-Type': 'text/plain; charset=utf-8' },
  });
export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug.length > 200) return text('Car currently unavailable', 404);
  try {
    const [car, settings] = await Promise.all([
      prisma.car.findUnique({ where: { slug } }),
      getSettings(),
    ]);
    if (!car || !car.published || !car.available) return text('Car currently unavailable', 404);
    const res = NextResponse.redirect(whatsAppUrl(settings.whatsappNumber, car), 302);
    res.headers.set('Cache-Control', 'no-store');
    return res;
  } catch {
    console.error('WhatsApp redirect failed');
    return text('WhatsApp is unavailable right now. Please call us instead.', 503);
  }
}
