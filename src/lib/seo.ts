import type { Metadata } from 'next';
import type { SiteSettings } from '@prisma/client';
import { carSlugFromName } from './car-slugs';
import { BRAND_ALIASES, BRAND_NAME, DEFAULT_ADDRESS, INSTAGRAM_URL } from './site-copy';

// Public site address used for canonical links, the sitemap and structured data.
// A trailing slash in the environment value is ignored, so URLs never contain "//".
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(
  /\/+$/,
  '',
);

export const absoluteUrl = (pathOrUrl: string) => new URL(pathOrUrl, `${SITE_URL}/`).toString();

// The logo is 1280x640 on a dark background, which suits link previews as is.
export const DEFAULT_SHARE_IMAGE = {
  url: '/logo.jpeg',
  width: 1280,
  height: 640,
  alt: `${BRAND_NAME} – self-drive car rentals in Hyderabad`,
};

type ShareImage = string | { url: string; width?: number; height?: number; alt?: string };

// Title, description, canonical URL and link-preview tags for one public page.
export function pageMetadata({
  title,
  description,
  path,
  image = DEFAULT_SHARE_IMAGE,
  absoluteTitle = false,
}: {
  title: string;
  description: string;
  path: string;
  image?: ShareImage;
  absoluteTitle?: boolean;
}): Metadata {
  const fullTitle = absoluteTitle ? title : `${title} | ${BRAND_NAME}`;
  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      siteName: BRAND_NAME,
      locale: 'en_IN',
      url: path,
      title: fullTitle,
      description,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: fullTitle,
      description,
      images: [image],
    },
  };
}

// Social share previews cannot show SVG images, so fall back to the logo for those.
export const shareImageFor = (imageUrl: string | null | undefined, alt: string): ShareImage =>
  imageUrl && !/\.svg($|\?)/i.test(imageUrl) ? { url: imageUrl, alt } : DEFAULT_SHARE_IMAGE;

export const locationSlug = carSlugFromName;

export const BUSINESS_ID = `${SITE_URL}/#business`;

type BusinessSettings = Pick<
  SiteSettings,
  'businessName' | 'phoneNumber' | 'contactEmail' | 'address' | 'mapsUrl' | 'description'
>;

function postalAddress(address: string) {
  // The default address matches the Google Business Profile, so it is split into fields.
  if (address === DEFAULT_ADDRESS)
    return {
      '@type': 'PostalAddress',
      streetAddress: 'Sai Baba Temple, Press Colony, Mansoorabad',
      addressLocality: 'Hyderabad',
      addressRegion: 'Telangana',
      postalCode: '500068',
      addressCountry: 'IN',
    };
  return {
    '@type': 'PostalAddress',
    streetAddress: address,
    addressLocality: 'Hyderabad',
    addressRegion: 'Telangana',
    addressCountry: 'IN',
  };
}

const rupees = (amount: number) => `₹${amount.toLocaleString('en-IN')}`;

export function dailyPriceRange(prices: number[]) {
  const valid = prices.filter((p) => p > 0);
  if (!valid.length) return undefined;
  const min = Math.min(...valid);
  const max = Math.max(...valid);
  return min === max ? `${rupees(min)} per day` : `${rupees(min)}–${rupees(max)} per day`;
}

// Short reference to the business, for use inside other structured data.
export const businessReference = (
  settings: Pick<SiteSettings, 'businessName' | 'phoneNumber'>,
) => ({
  '@type': 'AutoRental',
  '@id': BUSINESS_ID,
  name: settings.businessName,
  url: absoluteUrl('/'),
  telephone: settings.phoneNumber,
});

export function businessJsonLd(
  settings: BusinessSettings,
  { areas = [], priceRange }: { areas?: string[]; priceRange?: string } = {},
) {
  return {
    '@context': 'https://schema.org',
    '@type': 'AutoRental',
    '@id': BUSINESS_ID,
    name: settings.businessName,
    alternateName: BRAND_ALIASES.filter((alias) => alias !== settings.businessName),
    url: absoluteUrl('/'),
    logo: absoluteUrl('/logo.jpeg'),
    image: absoluteUrl('/logo.jpeg'),
    description: settings.description,
    telephone: settings.phoneNumber,
    email: settings.contactEmail,
    address: postalAddress(settings.address),
    hasMap: settings.mapsUrl,
    openingHoursSpecification: {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      opens: '00:00',
      closes: '23:59',
    },
    areaServed: [
      { '@type': 'City', name: 'Hyderabad' },
      ...areas.map((name) => ({ '@type': 'Place', name: `${name}, Hyderabad` })),
    ],
    ...(priceRange ? { priceRange } : {}),
    currenciesAccepted: 'INR',
    sameAs: [INSTAGRAM_URL],
  };
}

export const websiteJsonLd = () => ({
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: BRAND_NAME,
  alternateName: BRAND_ALIASES,
  url: absoluteUrl('/'),
  publisher: { '@id': BUSINESS_ID },
});

export const breadcrumbJsonLd = (items: [name: string, path: string][]) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, path], i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name,
    item: absoluteUrl(path),
  })),
});

export const faqJsonLd = (faqs: { question: string; answer: string }[]) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map((q) => ({
    '@type': 'Question',
    name: q.question,
    acceptedAnswer: { '@type': 'Answer', text: q.answer },
  })),
});
