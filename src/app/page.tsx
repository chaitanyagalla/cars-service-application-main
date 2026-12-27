import type { Metadata } from 'next';
import Link from 'next/link';
import {
  MapPin,
  MessageCircle,
  Phone,
  Mail,
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  Tag,
  Headset,
  Star,
} from 'lucide-react';
import CustomerLayout from '@/components/customer-layout';
import { CarCard, LocationCard } from '@/components/site-shell';
import FleetCarousel from '@/components/fleet-carousel';
import BookingJourney from '@/components/booking-journey';
import HeroScene from '@/components/hero-scene';
import Testimonials from '@/components/testimonials';
import { getCars, getSettings, getLocations, getFaqs, getTestimonials } from '@/lib/store';
import { usesDefaultHeadline } from '@/lib/site-copy';
import JsonLd from '@/components/json-ld';
import {
  businessJsonLd,
  dailyPriceRange,
  locationSlug,
  pageMetadata,
  websiteJsonLd,
} from '@/lib/seo';
export const dynamic = 'force-dynamic';
export const metadata: Metadata = pageMetadata({
  title: 'Self Drive Cars in Hyderabad | Luxury Self Drive Cars',
  absoluteTitle: true,
  description:
    'Rent self-drive cars in Hyderabad with clear daily rates, kilometres included, pickup or doorstep delivery, and 24/7 support on call and WhatsApp.',
  path: '/',
});
export default async function HomePage() {
  const [cars, settings, locations, faqs, reviews] = await Promise.all([
    getCars(),
    getSettings(),
    getLocations(),
    getFaqs(),
    getTestimonials(),
  ]);
  const useReferenceHeadline = usesDefaultHeadline(settings.headline);
  return (
    <CustomerLayout>
      <JsonLd
        data={[
          businessJsonLd(settings, {
            areas: locations.map((l) => l.name),
            priceRange: dailyPriceRange(cars.map((c) => c.priceDay)),
          }),
          websiteJsonLd(),
        ]}
      />
      <HeroScene>
        <div className="container hero-inner">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow" data-hero-reveal="badge">
              <Star size={16} fill="currentColor" aria-hidden="true" />
              Trusted Car Rentals in Hyderabad
            </div>
            <h1 className="display" id="hero-heading">
              {useReferenceHeadline ? (
                <>
                  <span data-hero-reveal="headline-first">
                    Freedom to <em className="text-accent">drive.</em>
                  </span>
                  <span data-hero-reveal="headline-second">On your own schedule.</span>
                </>
              ) : (
                <span data-hero-reveal="headline-first">{settings.headline}</span>
              )}
            </h1>
            <p className="sub" data-hero-reveal="description">
              {useReferenceHeadline
                ? 'Well-kept self-drive cars with clear daily rates, pickup or doorstep delivery, and a team that confirms every detail before you drive.'
                : settings.description}
            </p>
            <div className="actions" data-hero-reveal="actions">
              <Link className="btn btn-gold" href="/cars">
                Explore Cars <ArrowRight size={21} aria-hidden="true" />
              </Link>
              <a
                className="btn btn-outline"
                href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}?text=${encodeURIComponent('Hi, I would like a quote for a self-drive car in Hyderabad.')}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Get a Quote
              </a>
            </div>
            <ul className="hero-benefits" aria-label="Rental benefits" data-hero-reveal="benefits">
              <li>
                <BadgeCheck size={26} aria-hidden="true" /> Verified Fleet
              </li>
              <li>
                <Tag size={26} aria-hidden="true" /> No Hidden Charges
              </li>
              <li>
                <Headset size={26} aria-hidden="true" /> Instant Support
              </li>
            </ul>
          </div>
        </div>
      </HeroScene>
      <section className="section fleet-section" id="cars" aria-labelledby="fleet-heading">
        <div className="container">
          <div className="center">
            <span className="eyebrow fleet-eyebrow">
              <Star size={14} fill="currentColor" aria-hidden="true" /> Top Rated Cars
            </span>
            <h2 className="display" id="fleet-heading">
              Explore Our <span>Car Fleet</span>
            </h2>
            <p className="sub fleet-subtitle">
              Premium self-drive cars in Hyderabad. Choose from our most popular vehicles.
            </p>
          </div>
          <FleetCarousel>
            {cars.map((c) => (
              <CarCard key={c.id} car={c} />
            ))}
          </FleetCarousel>
          {cars.length > 0 && (
            <div className="center fleet-action">
              <Link className="btn btn-outline" href="/cars">
                View All Cars
              </Link>
            </div>
          )}
        </div>
      </section>
      <BookingJourney whatsappNumber={settings.whatsappNumber} />
      <section
        className="section delivery-section"
        id="locations"
        aria-labelledby="delivery-heading"
      >
        <div className="container">
          <div className="center">
            <span className="eyebrow">Delivery Locations</span>
            <h2 className="display" id="delivery-heading">
              Doorstep Delivery Across <span className="text-accent">Hyderabad</span>
            </h2>
            <p className="sub">Contact our team to check delivery availability for your area.</p>
          </div>
          <div className="location-grid">
            {locations.map((l) => (
              <LocationCard
                key={l.id}
                name={l.name}
                subtitle={l.subtitle}
                href={`/locations/${locationSlug(l.name)}`}
              />
            ))}
          </div>
          <div className="center delivery-action">
            <Link className="btn btn-outline" href="/locations">
              View All Locations
            </Link>
          </div>
        </div>
      </section>
      <section className="section faq-section" id="faqs" aria-labelledby="faq-heading">
        <div className="container">
          <div className="center">
            <span className="eyebrow">FAQ</span>
            <h2 className="display" id="faq-heading">
              Common Questions About Our <span className="text-accent">Self-Drive Cars</span>
            </h2>
            <p className="sub">Quick answers before you hit the road.</p>
          </div>
          <div className="faq-list">
            {faqs.slice(0, 5).map((q, i) => (
              <details className="panel faq-item" name="home-faqs" key={q.id} open={i === 0}>
                <summary>{q.question}</summary>
                <p>{q.answer}</p>
              </details>
            ))}
          </div>
          <div className="center faq-action">
            <Link className="btn btn-outline" href="/faqs">
              Read All FAQs
            </Link>
          </div>
        </div>
      </section>
      <Testimonials reviews={reviews} googleUrl={settings.mapsUrl} />
      <section className="office-section" id="office" aria-labelledby="office-heading">
        <div className="container">
          <div className="office-heading">
            <h2 className="display" id="office-heading">
              A local team. A real conversation.
            </h2>
          </div>
          <div className="office-grid">
            <div className="office-map">
              <iframe
                title="Our office location on Google Maps"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                src={`https://maps.google.com/maps?q=${encodeURIComponent(`${settings.businessName}, ${settings.address}`)}&output=embed`}
              />
              <div className="office-map-footer">
                <span>
                  <MapPin size={16} aria-hidden="true" /> Find us in Hyderabad
                </span>
                <a href={settings.mapsUrl} rel="noopener noreferrer" target="_blank">
                  Get directions <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
            </div>
            <div className="office-details">
              <h3>Let’s talk about your plans.</h3>
              <div className="office-contact-list">
                <a
                  className="office-contact-row"
                  href={settings.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className="office-contact-icon">
                    <MapPin size={18} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="office-contact-label">Visit us</span>
                    <span className="office-contact-value">{settings.address}</span>
                  </span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a
                  className="office-contact-row"
                  href={`tel:${settings.phoneNumber.replace(/\D/g, '')}`}
                >
                  <span className="office-contact-icon">
                    <Phone size={18} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="office-contact-label">Give us a call</span>
                    <span className="office-contact-value">{settings.phoneNumber}</span>
                  </span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
                <a className="office-contact-row" href={`mailto:${settings.contactEmail}`}>
                  <span className="office-contact-icon">
                    <Mail size={18} aria-hidden="true" />
                  </span>
                  <span>
                    <span className="office-contact-label">Drop us a note</span>
                    <span className="office-contact-value">{settings.contactEmail}</span>
                  </span>
                  <ArrowUpRight size={16} aria-hidden="true" />
                </a>
              </div>
              <a
                className="btn btn-gold office-whatsapp"
                href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={17} aria-hidden="true" /> Message on WhatsApp
                <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </section>
      <section className="booking-cta-section" id="contact" aria-labelledby="booking-cta-heading">
        <div className="container">
          <div className="booking-cta">
            <div className="booking-cta-copy">
              <h2 className="display" id="booking-cta-heading">
                Your plans. Your car. Let’s go.
              </h2>
              <p>Find your car. Share your dates. We’ll help you take it from there.</p>
            </div>
            <div className="booking-cta-actions">
              <Link className="btn booking-cta-primary" href="/cars">
                Find your car <ArrowRight size={18} aria-hidden="true" />
              </Link>
              <div className="booking-cta-secondary">
                <a
                  href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle size={16} aria-hidden="true" /> WhatsApp us
                </a>
                <a href={`tel:${settings.phoneNumber.replace(/\D/g, '')}`}>
                  <Phone size={15} aria-hidden="true" /> Call us
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </CustomerLayout>
  );
}
