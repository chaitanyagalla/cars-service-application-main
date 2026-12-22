import Link from 'next/link';
import CustomerLayout from '@/components/customer-layout';
import { WhatsAppIcon } from '@/components/site-shell';
import InstagramIcon from '@/components/instagram-icon';
import { getCars, getLocations, getSettings } from '@/lib/store';
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CarFront,
  CircleCheck,
  Clock3,
  Headset,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  ShieldCheck,
  Tag,
  Truck,
  Wallet,
} from 'lucide-react';
import { INSTAGRAM_HANDLE, INSTAGRAM_URL, MIN_DRIVER_AGE } from '@/lib/site-copy';
import { pageMetadata } from '@/lib/seo';
import styles from './about.module.css';
export const dynamic = 'force-dynamic';
export const metadata = pageMetadata({
  title: 'About Us',
  description:
    'Luxury Self Drive Cars is a self-drive car rental service in Hyderabad offering clear daily rates, pickup or doorstep delivery, and 24/7 support on call and WhatsApp.',
  path: '/about',
});

const categoryNames: Record<string, string> = {
  HATCHBACK: 'hatchbacks',
  SEDAN: 'sedans',
  MPV: 'MPVs',
  SUV: 'SUVs',
};
const listText = (items: string[]) =>
  items.length > 1 ? `${items.slice(0, -1).join(', ')} and ${items.at(-1)}` : (items[0] ?? '');

const reasons = [
  {
    icon: BadgeCheck,
    title: 'Verified fleet',
    text: 'Well-kept self-drive cars, with clear pricing for each one.',
  },
  {
    icon: Tag,
    title: 'No hidden charges',
    text: 'We confirm availability, the final price and the deposit on WhatsApp before you pay anything.',
  },
  {
    icon: Truck,
    title: 'Pickup or doorstep delivery',
    text: 'Collect your car or have it delivered, depending on your area.',
  },
  {
    icon: Plane,
    title: 'Airport pickup and drop',
    text: 'Pickup and drop at RGI Airport can be arranged on request.',
  },
  {
    icon: Headset,
    title: 'Support 24/7',
    text: 'Reach our team on call or WhatsApp, any time of day.',
  },
];
const steps = [
  {
    icon: CarFront,
    title: 'Choose a vehicle',
    text: 'Browse car categories, published prices and key specifications.',
  },
  {
    icon: MessageCircle,
    title: 'Connect directly',
    text: 'Start a prefilled WhatsApp chat with your chosen vehicle details.',
  },
  {
    icon: ShieldCheck,
    title: 'Confirm the terms',
    text: 'Our team confirms availability, pickup, deposit, documents and final charges.',
  },
];

export default async function AboutPage() {
  const [settings, cars, locations] = await Promise.all([getSettings(), getCars(), getLocations()]);
  const categories = Object.keys(categoryNames)
    .filter((key) => cars.some((car) => car.category === key))
    .map((key) => categoryNames[key]);
  const fleet = categories.length ? listText(categories) : 'cars';
  const whatsappHref = `https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`;
  const stats = [
    cars.length > 0 && { value: String(cars.length), label: 'Self-drive cars' },
    categories.length > 0 && { value: String(categories.length), label: 'Car types' },
    locations.length > 0 && { value: String(locations.length), label: 'Areas served' },
    { value: '24/7', label: 'Call & WhatsApp support' },
  ].filter((s): s is { value: string; label: string } => Boolean(s));
  const contacts = [
    {
      icon: MapPin,
      label: 'Visit our office',
      value: settings.address,
      href: settings.mapsUrl,
      external: true,
    },
    {
      icon: Phone,
      label: 'Give us a call',
      value: settings.phoneNumber,
      href: `tel:${settings.phoneNumber.replace(/\D/g, '')}`,
      external: false,
    },
    {
      icon: Mail,
      label: 'Drop us a note',
      value: settings.contactEmail,
      href: `mailto:${settings.contactEmail}`,
      external: false,
    },
    {
      icon: InstagramIcon,
      label: 'Follow us on Instagram',
      value: `@${INSTAGRAM_HANDLE}`,
      href: INSTAGRAM_URL,
      external: true,
    },
  ];

  return (
    <CustomerLayout>
      <section className={styles.hero}>
        <div className="container">
          <div className="center">
            <span className="eyebrow">About Our Service</span>
            <h1 className="display page-title">
              Freedom to Explore, <span className="text-accent">Your Way</span>
            </h1>
            <p className="sub">{settings.description}</p>
          </div>
          <ul className={styles.stats} aria-label="At a glance">
            {stats.map((s) => (
              <li className={styles.stat} key={s.label}>
                <span className={styles.statValue}>{s.value}</span>
                <span className={styles.statLabel}>{s.label}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="detail-section detail-band" aria-labelledby="about-story-heading">
        <div className={`container ${styles.story}`}>
          <div>
            <span className="eyebrow">Who we are</span>
            <div className="detail-head">
              <h2 id="about-story-heading">Self-drive car rental in Hyderabad</h2>
            </div>
            <div className={styles.storyText}>
              <p>
                {settings.businessName} is a self-drive car rental service based in Hyderabad,
                Telangana. We rent well-kept {fleet} that you drive yourself, whether you need a car
                for a day, a weekend or a longer trip. Customers choose us for family trips,
                business travel, weekend getaways, airport transfers, weddings and special
                occasions.
              </p>
              <p>
                Every car page shows the daily rate, the kilometres included, the charge for extra
                distance and the refundable deposit, so you know the costs before you enquire. You
                can collect your car or have it delivered to your doorstep, depending on your area.
                {locations.length > 0 && (
                  <>
                    {' '}
                    See the <Link href="/locations">areas we serve across Hyderabad</Link>.
                  </>
                )}
              </p>
            </div>
          </div>
          <div className="detail-card">
            <h3>Why customers choose us</h3>
            <ul className="detail-notes">
              {reasons.map(({ icon: Icon, title, text }) => (
                <li key={title}>
                  <span className={styles.reasonIcon} aria-hidden="true">
                    <Icon size={20} />
                  </span>
                  <div>
                    <strong>{title}</strong>
                    <span>{text}</span>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="detail-section" aria-labelledby="about-steps-heading">
        <div className="container">
          <div className="detail-head center">
            <h2 id="about-steps-heading">How renting with us works</h2>
            <p>Three simple steps from choosing a car to driving away.</p>
          </div>
          <ol className={`feature-grid ${styles.steps}`}>
            {steps.map(({ icon: Icon, title, text }) => (
              <li className={`panel feature ${styles.step}`} key={title}>
                <div className="feature-icon" aria-hidden="true">
                  <Icon size={30} />
                </div>
                <h3>{title}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="detail-section detail-band" aria-labelledby="about-visit-heading">
        <div className="container">
          <div className="detail-head center">
            <h2 id="about-visit-heading">Before you book</h2>
            <p>What to bring, and how to reach us.</p>
          </div>
          <div className={styles.pair}>
            <div className="detail-card">
              <h3>What you need to rent a car</h3>
              <ul className="detail-checklist">
                <li>
                  <CircleCheck size={20} aria-hidden="true" /> Your original driving licence
                </li>
                <li>
                  <CircleCheck size={20} aria-hidden="true" /> Your Aadhaar card or another valid ID
                </li>
                <li>
                  <CircleCheck size={20} aria-hidden="true" /> Drivers must be {MIN_DRIVER_AGE} or
                  older
                </li>
              </ul>
              <h3 className={styles.subHeading}>How to pay</h3>
              <ul className="detail-checklist">
                <li>
                  <Wallet size={20} aria-hidden="true" /> UPI, bank transfer or cash
                </li>
                <li>
                  <Wallet size={20} aria-hidden="true" /> An advance payment confirms your booking.
                  We share the amount when we confirm availability.
                </li>
              </ul>
              <p className={styles.cardNote}>
                Read our{' '}
                <Link className={styles.inlineLink} href="/terms">
                  rental terms
                </Link>{' '}
                for the full rules on booking, payment, outstation trips, fuel, kilometres and
                returns.
              </p>
              <div className={styles.contactActions}>
                <Link className="btn btn-outline" href="/cars">
                  Browse cars <ArrowRight size={18} aria-hidden="true" />
                </Link>
              </div>
            </div>
            <div className="detail-card">
              <h3>Visit or contact us</h3>
              <div className="office-contact-list">
                {contacts.map(({ icon: Icon, label, value, href, external }) => (
                  <a
                    className="office-contact-row"
                    href={href}
                    key={label}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    <span className="office-contact-icon" aria-hidden="true">
                      <Icon size={18} />
                    </span>
                    <span>
                      <span className="office-contact-label">{label}</span>
                      <span className="office-contact-value">{value}</span>
                    </span>
                    <ArrowUpRight size={16} aria-hidden="true" />
                  </a>
                ))}
                <div className="office-contact-row">
                  <span className="office-contact-icon" aria-hidden="true">
                    <Clock3 size={18} />
                  </span>
                  <span>
                    <span className="office-contact-label">Opening hours</span>
                    <span className="office-contact-value">Open 24 hours, 7 days a week</span>
                  </span>
                </div>
              </div>
              <div className={styles.contactActions}>
                <a
                  className="btn btn-gold"
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <WhatsAppIcon size={20} /> Message us on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </CustomerLayout>
  );
}
