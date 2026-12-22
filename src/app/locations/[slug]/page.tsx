import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ChevronRight, MapPin } from 'lucide-react';
import CustomerLayout from '@/components/customer-layout';
import JsonLd from '@/components/json-ld';
import { CarCard, LocationCard, WhatsAppIcon } from '@/components/site-shell';
import { getCars, getFaqs, getLocations, getSettings } from '@/lib/store';
import { MIN_DRIVER_AGE } from '@/lib/site-copy';
import {
  absoluteUrl,
  breadcrumbJsonLd,
  businessReference,
  locationSlug,
  pageMetadata,
} from '@/lib/seo';
export const dynamic = 'force-dynamic';

type Props = { params: Promise<{ slug: string }> };

const categoryNames: Record<string, string> = {
  HATCHBACK: 'hatchbacks',
  SEDAN: 'sedans',
  MPV: 'MPVs',
  SUV: 'SUVs',
};
const listText = (items: string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : (items[0] ?? '');

async function findArea(slug: string) {
  const areas = await getLocations();
  return { area: areas.find((a) => locationSlug(a.name) === slug), areas };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { area } = await findArea(slug);
  if (!area) return { title: 'Area not found' };
  const cars = await getCars();
  const prices = cars.map((c) => c.priceDay).filter((p) => p > 0);
  const from = prices.length ? ` from ₹${Math.min(...prices).toLocaleString('en-IN')} per day` : '';
  return pageMetadata({
    title: `Self Drive Cars in ${area.name}, Hyderabad`,
    description: `Rent a self-drive car in ${area.name}, Hyderabad${from}. Pickup or doorstep delivery, clear daily rates with kilometres included, and 24/7 support on WhatsApp.`,
    path: `/locations/${slug}`,
  });
}

export default async function AreaPage({ params }: Props) {
  const { slug } = await params;
  const [{ area, areas }, cars, settings, faqs] = await Promise.all([
    findArea(slug),
    getCars(),
    getSettings(),
    getFaqs(),
  ]);
  if (!area) notFound();

  const categories = Object.keys(categoryNames)
    .filter((key) => cars.some((car) => car.category === key))
    .map((key) => categoryNames[key]);
  const fleet = categories.length ? listText(categories) : 'cars';
  // Text written for this area in the admin panel; a neutral default until it is filled in.
  const intro = area.description.trim()
    ? area.description
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean)
    : [
        `Need a self-drive car in ${area.name}? ${settings.businessName} offers ${fleet} for self-drive rental in ${area.name}, with pickup or doorstep delivery depending on your exact address.`,
        'Share your address, dates and timings on WhatsApp. Our team confirms availability, delivery and the final price before you pay anything.',
      ];
  const whatsappHref = `https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent(
    `Hi! I'd like a self-drive car delivered in ${area.name}, Hyderabad.`,
  )}`;
  const otherAreas = areas.filter((a) => a.id !== area.id);
  const path = `/locations/${slug}`;
  const steps = [
    ['Share your trip', `Tell us your address in ${area.name}, your dates and timings.`],
    [
      'Get a confirmed quote',
      'We check availability and send the final price and security deposit on WhatsApp.',
    ],
    [
      'Confirm and drive',
      'Pay the advance to confirm, show your original documents at handover, and enjoy the drive.',
    ],
  ];
  const dailyPrices = cars.map((c) => c.priceDay).filter((p) => p > 0);

  return (
    <CustomerLayout>
      <JsonLd
        data={[
          {
            '@context': 'https://schema.org',
            '@type': 'Service',
            name: `Self drive car rental in ${area.name}, Hyderabad`,
            serviceType: 'Self-drive car rental',
            url: absoluteUrl(path),
            description: intro.join(' '),
            provider: businessReference(settings),
            areaServed: {
              '@type': 'Place',
              name: `${area.name}, Hyderabad`,
              containedInPlace: { '@type': 'City', name: 'Hyderabad' },
            },
            ...(dailyPrices.length
              ? {
                  offers: {
                    '@type': 'AggregateOffer',
                    priceCurrency: 'INR',
                    lowPrice: Math.min(...dailyPrices),
                    highPrice: Math.max(...dailyPrices),
                    offerCount: dailyPrices.length,
                  },
                }
              : {}),
          },
          breadcrumbJsonLd([
            ['Home', '/'],
            ['Locations', '/locations'],
            [area.name, path],
          ]),
        ]}
      />
      <section className="section">
        <div className="container">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <ol>
              <li>
                <Link href="/">Home</Link>
                <ChevronRight size={14} aria-hidden="true" />
              </li>
              <li>
                <Link href="/locations">Locations</Link>
                <ChevronRight size={14} aria-hidden="true" />
              </li>
              <li aria-current="page">{area.name}</li>
            </ol>
          </nav>
          <div className="center">
            <span className="eyebrow">
              <MapPin size={14} aria-hidden="true" />{' '}
              {area.subtitle.trim() || 'Pickup & doorstep delivery'}
            </span>
            <h1 className="display page-title">
              Self Drive Cars in <span className="text-accent">{area.name}</span>
            </h1>
          </div>
          <div className="legal-page about-copy" style={{ margin: '18px auto 0' }}>
            {intro.map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
          <div className="center" style={{ marginTop: 28 }}>
            <a
              className="btn btn-gold"
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon size={20} /> Ask about delivery in {area.name}
            </a>
          </div>
        </div>
      </section>

      {cars.length > 0 && (
        <section className="detail-section detail-band" aria-labelledby="area-cars-heading">
          <div className="container">
            <div className="detail-head detail-head-row">
              <div>
                <h2 id="area-cars-heading">Self-drive cars available in {area.name}</h2>
                <p>Daily rates with kilometres included. Final price confirmed on WhatsApp.</p>
              </div>
              <Link className="detail-all-link" href="/cars">
                View all cars
              </Link>
            </div>
            <div className="car-grid">
              {cars.map((c) => (
                <CarCard key={c.id} car={c} />
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="detail-section" aria-labelledby="area-steps-heading">
        <div className="container">
          <div className="detail-head">
            <h2 id="area-steps-heading">How to rent a self-drive car in {area.name}</h2>
            <p>
              Bring your original driving licence and Aadhaar card or another valid ID. Drivers must
              be {MIN_DRIVER_AGE} or older.
            </p>
          </div>
          <ol className="detail-steps">
            {steps.map(([title, text]) => (
              <li key={title}>
                <strong>{title}</strong>
                <span>{text}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="detail-section detail-band" aria-labelledby="area-faq-heading">
          <div className="container">
            <div className="detail-head">
              <h2 id="area-faq-heading">Common questions</h2>
            </div>
            <div className="faq-list">
              {faqs.slice(0, 4).map((q, i) => (
                <details className="panel faq-item" name="area-faqs" key={q.id} open={i === 0}>
                  <summary>{q.question}</summary>
                  <p>{q.answer}</p>
                </details>
              ))}
            </div>
            <div className="center" style={{ marginTop: 24 }}>
              <Link className="btn btn-outline" href="/faqs">
                Read All FAQs
              </Link>
            </div>
          </div>
        </section>
      )}

      {otherAreas.length > 0 && (
        <section className="detail-section" aria-labelledby="area-others-heading">
          <div className="container">
            <div className="detail-head">
              <h2 id="area-others-heading">Other areas we serve in Hyderabad</h2>
            </div>
            <div className="location-grid">
              {otherAreas.map((a) => (
                <LocationCard
                  key={a.id}
                  name={a.name}
                  subtitle={a.subtitle}
                  href={`/locations/${locationSlug(a.name)}`}
                />
              ))}
            </div>
          </div>
        </section>
      )}
    </CustomerLayout>
  );
}
