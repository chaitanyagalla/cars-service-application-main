import type { Metadata, Viewport } from 'next';
import { Analytics } from '@vercel/analytics/next';
import './globals.css';
import { AppFeedback } from '@/components/app-feedback';
import { DEFAULT_SHARE_IMAGE, SITE_URL } from '@/lib/seo';
import { BRAND_NAME } from '@/lib/site-copy';
export const viewport: Viewport = {
  themeColor: '#101b2d',
  colorScheme: 'dark',
};
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: 'Self Drive Cars in Hyderabad | Luxury Self Drive Cars',
    template: '%s | Luxury Self Drive Cars',
  },
  description:
    'Rent self-drive cars in Hyderabad with clear daily rates, kilometres included, pickup or doorstep delivery, and 24/7 support on call and WhatsApp.',
  applicationName: BRAND_NAME,
  openGraph: {
    type: 'website',
    siteName: BRAND_NAME,
    locale: 'en_IN',
    title: 'Luxury Self Drive Cars',
    description: 'Self-drive car rentals in Hyderabad with easy WhatsApp enquiries.',
    images: [DEFAULT_SHARE_IMAGE],
  },
  twitter: { card: 'summary_large_image', images: [DEFAULT_SHARE_IMAGE] },
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-theme="dark" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body>
        <AppFeedback>{children}</AppFeedback>
        <Analytics />
      </body>
    </html>
  );
}
