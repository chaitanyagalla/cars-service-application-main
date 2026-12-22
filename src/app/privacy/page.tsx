import { Mail, Phone } from 'lucide-react';
import CustomerLayout from '@/components/customer-layout';
import { getSettings } from '@/lib/store';
export const metadata = { title: 'Privacy Policy', alternates: { canonical: '/privacy' } };
export const dynamic = 'force-dynamic';

const sections: { id: string; title: string; body: string }[] = [
  {
    id: 'staff-login',
    title: 'Staff login',
    body: 'Authorized staff sign in with their assigned email and password. We store password hashes and use a secure session cookie to protect the admin area. Public visitors can browse cars and submit enquiries without an account.',
  },
  {
    id: 'booking-enquiries',
    title: 'Booking enquiries',
    body: 'When you submit the enquiry form, we collect your name, contact number, preferred pickup area, optional dates, and your notes so our team can respond to your rental request. These details are stored in our database and visible to authorized staff.',
  },
  {
    id: 'whatsapp',
    title: 'WhatsApp',
    body: 'When you choose WhatsApp, your browser opens a third-party service with a prewritten message. You choose whether to send it. WhatsApp has its own privacy terms.',
  },
  {
    id: 'map-content',
    title: 'Map content',
    body: 'The website embeds a Google map. Loading it may share browsing information with Google under its terms.',
  },
];

export default async function Privacy() {
  const s = await getSettings();
  return (
    <CustomerLayout>
      <section className="section terms-page">
        <div className="container">
          <div className="terms-wrap">
            <header className="terms-hero">
              <span className="eyebrow">Your information</span>
              <h1 className="display terms-title">Privacy Policy</h1>
              <p className="terms-lead">
                Draft for business review. This policy must be reviewed and customized before
                launch.
              </p>
            </header>

            <div className="terms-layout">
              <nav className="terms-toc" aria-label="On this page">
                <p className="terms-toc-label">On this page</p>
                <ol>
                  {sections.map((section, index) => (
                    <li key={section.id}>
                      <a href={`#${section.id}`}>
                        <span>{String(index + 1).padStart(2, '0')}</span>
                        {section.title}
                      </a>
                    </li>
                  ))}
                  <li>
                    <a href="#questions">
                      <span>?</span>
                      Your questions
                    </a>
                  </li>
                </ol>
              </nav>

              <div className="terms-body">
                {sections.map((section, index) => (
                  <section
                    className="terms-section"
                    id={section.id}
                    key={section.id}
                    aria-labelledby={`${section.id}-heading`}
                  >
                    <h2 id={`${section.id}-heading`}>
                      <span className="terms-num" aria-hidden="true">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      {section.title}
                    </h2>
                    <p>{section.body}</p>
                  </section>
                ))}

                <aside className="terms-contact" id="questions" aria-labelledby="questions-heading">
                  <h2 id="questions-heading">Your questions</h2>
                  <p>
                    Contact {s.contactEmail} for enquiries about your stored information. The
                    business should specify retention periods, deletion rights, data transfers and
                    applicable law before publishing this policy.
                  </p>
                  <div className="terms-contact-actions">
                    <a className="btn btn-gold" href={`mailto:${s.contactEmail}`}>
                      <Mail size={18} aria-hidden="true" /> {s.contactEmail}
                    </a>
                    <a className="btn btn-outline" href={`tel:${s.phoneNumber.replace(/\D/g, '')}`}>
                      <Phone size={18} aria-hidden="true" /> {s.phoneNumber}
                    </a>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </div>
      </section>
    </CustomerLayout>
  );
}
