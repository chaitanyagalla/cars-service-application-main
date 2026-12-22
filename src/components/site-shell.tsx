import Link from 'next/link';
import Image from 'next/image';
import { CarFront, Phone, MapPin, Clock3, Mail, UsersRound, Fuel, Settings } from 'lucide-react';
import type { SiteSettings } from '@prisma/client';
import { whatsAppUrl } from '@/lib/whatsapp';
import type { Car } from '@prisma/client';
import type { RatedCar } from '@/lib/car-ratings';
import MobileNavigation from './mobile-navigation';
import ScrollHidingHeader from './scroll-hiding-header';
import { LoadingCarImage } from './loading-car-image';
import MobileFooter from './mobile-footer';
import WhatsAppContact from './whatsapp-contact';
import InstagramIcon from './instagram-icon';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL } from '@/lib/site-copy';

export function WhatsAppIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d="M12 2a10 10 0 0 0-8.66 15L2 22l5.14-1.35A10 10 0 1 0 12 2Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        fill="currentColor"
        d="M16.75 13.43c-.27-.14-1.61-.79-1.86-.88-.25-.1-.43-.14-.61.14-.18.27-.7.88-.86 1.06-.16.18-.32.2-.59.07-.27-.14-1.14-.42-2.17-1.34-.8-.72-1.34-1.61-1.5-1.88-.16-.27-.02-.42.12-.56.12-.12.27-.32.4-.48.14-.16.18-.27.27-.45.1-.18.05-.34-.02-.48-.07-.14-.61-1.48-.84-2.03-.22-.53-.45-.46-.61-.47h-.52c-.18 0-.48.07-.73.34-.25.27-.95.93-.95 2.27s.98 2.63 1.11 2.81c.14.18 1.92 2.93 4.65 4.1.65.28 1.16.44 1.55.56.65.2 1.25.17 1.72.1.52-.08 1.61-.66 1.84-1.3.23-.64.23-1.19.16-1.3-.07-.11-.25-.18-.52-.31Z"
      />
    </svg>
  );
}

export function Header({ settings }: { settings: SiteSettings }) {
  const nav = [
    ['Home', '/'],
    ['Cars', '/cars'],
    ['Locations', '/locations'],
    ['About Us', '/about'],
    ['FAQs', '/faqs'],
  ];
  return (
    <ScrollHidingHeader>
      <div className="container head-inner">
        <Link href="/" aria-label="Luxury Self Drive Cars home">
          <Image
            className="logo"
            src="/logo.jpeg"
            alt="Luxury Self Drive Cars"
            width={92}
            height={92}
          />
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          {nav.map(([label, href]) => (
            <Link key={href} href={href}>
              {label}
            </Link>
          ))}
        </nav>
        <div className="head-actions">
          <a className="phone" href={`tel:${settings.phoneNumber.replace(/\D/g, '')}`}>
            <Phone size={20} aria-hidden="true" /> {settings.phoneNumber}
          </a>
          <Link className="btn btn-gold header-booking" href="/cars">
            Book Now
          </Link>
          <MobileNavigation links={nav} />
        </div>
      </div>
      <nav className="mobile-nav container" aria-label="Mobile navigation">
        {nav.map(([label, href]) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
      </nav>
    </ScrollHidingHeader>
  );
}
export function Footer({
  settings,
  cars = [],
  locations = [],
}: {
  settings: SiteSettings;
  cars?: Pick<Car, 'name' | 'slug'>[];
  locations?: { name: string }[];
}) {
  return (
    <footer className="footer">
      <div className="container">
        <MobileFooter settings={settings} cars={cars} locations={locations} />
        <div className="foot-grid">
          <div className="foot-brand">
            <Link href="/" aria-label={`${settings.businessName} home`}>
              <Image
                className="logo"
                src="/logo.jpeg"
                alt={settings.businessName}
                width={108}
                height={100}
              />
            </Link>
            <p className="foot-tagline">{settings.description}</p>
            <div className="foot-social">
              <a
                href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat with us on WhatsApp"
              >
                <WhatsAppIcon size={19} />
              </a>
              <a
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Follow @${INSTAGRAM_HANDLE} on Instagram`}
              >
                <InstagramIcon size={18} />
              </a>
            </div>
          </div>
          <div>
            <h3>Get in touch</h3>
            <ul className="foot-contact">
              <li>
                <a href={`tel:${settings.phoneNumber.replace(/\D/g, '')}`}>
                  <Phone size={16} aria-hidden="true" />
                  <span>{settings.phoneNumber}</span>
                </a>
              </li>
              <li>
                <a href={`mailto:${settings.contactEmail}`}>
                  <Mail size={16} aria-hidden="true" />
                  <span>{settings.contactEmail}</span>
                </a>
              </li>
              <li>
                <a href={settings.mapsUrl} target="_blank" rel="noopener noreferrer">
                  <MapPin size={16} aria-hidden="true" />
                  <span>{settings.address}</span>
                </a>
              </li>
              <li>
                <span>
                  <Clock3 size={16} aria-hidden="true" />
                  <span>Contact us 24/7</span>
                </span>
              </li>
            </ul>
          </div>
          <div>
            <h3>Our cars</h3>
            <ul className="foot-links">
              {cars.slice(0, 14).map((c) => (
                <li key={c.slug}>
                  <Link href={`/cars/${c.slug}`}>{c.name}</Link>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3>Service areas</h3>
            <ul className="foot-chips">
              {locations.map((l) => (
                <li key={l.name}>
                  <Link href="/locations">{l.name}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="footer-bottom">
          <p>
            © {new Date().getFullYear()} {settings.businessName}. Prices, availability and terms are
            subject to confirmation.
          </p>
          <nav className="foot-legal" aria-label="Legal">
            <Link href="/privacy">Privacy Policy</Link>
            <Link href="/terms">Rental Terms</Link>
          </nav>
        </div>
      </div>
    </footer>
  );
}
export function FloatingWhatsApp({ phone }: { phone: string }) {
  return (
    <WhatsAppContact phone={phone}>
      <WhatsAppIcon size={30} />
    </WhatsAppContact>
  );
}
export function LocationCard({
  name,
  subtitle,
  href,
}: {
  name: string;
  subtitle?: string | null;
  href?: string;
}) {
  const content = (
    <>
      <span className="location-pin">
        <MapPin aria-hidden="true" />
      </span>
      <strong>{name}</strong>
      {subtitle?.trim() ? <span className="location-area">{subtitle}</span> : null}
    </>
  );
  return href ? (
    <Link className="panel location-card" href={href}>
      {content}
    </Link>
  ) : (
    <div className="panel location-card">{content}</div>
  );
}
export function CarCard({ car }: { car: RatedCar }) {
  return (
    <article className="car-card panel">
      <Link href={`/cars/${car.slug}`} className="car-photo">
        <LoadingCarImage src={car.imageUrl} alt={`${car.name} self-drive car`} loading="lazy" />
        {car.featured && <span className="popular">★ Popular</span>}
      </Link>
      <div className="car-info">
        <div className="car-title-row">
          <div>
            <h3>
              <Link href={`/cars/${car.slug}`}>{car.name}</Link>
            </h3>
            <p>{car.category.charAt(0) + car.category.slice(1).toLowerCase()}</p>
          </div>
          <div className="price">
            ₹{car.priceDay.toLocaleString('en-IN')}
            <small>per day</small>
          </div>
        </div>
        {car.rating != null && (
          <div className="rating">
            {'★'.repeat(Math.round(car.rating))}{' '}
            <span className="muted">
              {car.rating.toFixed(1)} / 5 ({car.ratingCount}{' '}
              {car.ratingCount === 1 ? 'rating' : 'ratings'})
            </span>
          </div>
        )}
        <div className="car-meta">
          <span>
            <UsersRound size={18} aria-hidden="true" /> {car.seats} seats
          </span>
          <span>
            <Fuel size={18} aria-hidden="true" /> {car.fuel}
          </span>
          <span>
            <Settings size={18} aria-hidden="true" /> {car.transmission}
          </span>
        </div>
        <div className="pills">
          <span className="pill">{car.includedKm} km/day</span>
          <span className="pill">Refundable deposit</span>
          <span className="pill">Doorstep delivery</span>
        </div>
        <div className="card-actions">
          <Link className="btn btn-outline" href={`/cars/${car.slug}`}>
            View Details →
          </Link>
          {car.available ? (
            <a
              className="square-whatsapp"
              href={`/api/whatsapp/${car.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Enquire on WhatsApp for ${car.name}`}
            >
              <WhatsAppIcon size={32} />
            </a>
          ) : (
            <span className="pill">Unavailable</span>
          )}
        </div>
      </div>
    </article>
  );
}
