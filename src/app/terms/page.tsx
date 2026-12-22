import CustomerLayout from '@/components/customer-layout';
import { getSettings } from '@/lib/store';
import { MIN_DRIVER_AGE } from '@/lib/site-copy';
export const metadata = {
  title: 'Rental Terms',
  description:
    'Rental rules for self-drive cars in Hyderabad: documents, licences, payment, deposit, outstation trips, fuel, kilometres, tolls, fines, damage and returns.',
  alternates: { canonical: '/terms' },
};
export const dynamic = 'force-dynamic';

const sections: { title: string; rules: string[] }[] = [
  {
    title: 'Documents and eligibility',
    rules: [
      'A valid driving licence is required.',
      'Driving licences issued in other Indian states are accepted after verification.',
      'International driving licences are accepted only as permitted under Indian driving regulations.',
      'You also need an Aadhaar card or another valid government ID.',
      `Drivers must be ${MIN_DRIVER_AGE} years or older.`,
      'We verify your original documents before the car is delivered.',
    ],
  },
  {
    title: 'Booking and payment',
    rules: [
      'An enquiry on WhatsApp or through our form does not reserve a car. Your booking is confirmed once the advance payment is made.',
      'We accept payment by UPI, bank transfer or cash.',
      'The advance amount is shared with you when we confirm your booking.',
      'A security deposit is paid before the car is delivered. The amount depends on the car.',
      'If you need the car for longer, the extension must be approved by us before your booking ends.',
      'Cancellation charges may apply.',
    ],
  },
  {
    title: 'Using the car',
    rules: [
      'Only the registered customer or drivers approved by us may drive the car.',
      'No rash driving or racing.',
      'No smoking inside the car.',
      'No driving under the influence of alcohol or drugs.',
      'The car must not be used for any illegal activity.',
      'Do not take the car outside the permitted area without our approval.',
    ],
  },
  {
    title: 'Outstation trips',
    rules: [
      'Trips outside Hyderabad are allowed only with our prior approval.',
      'Share your route and travel dates when you enquire, so we can confirm them before you book.',
    ],
  },
  {
    title: 'Kilometres and fuel',
    rules: [
      'Each package includes a daily kilometre limit, shown on the car’s page.',
      'Kilometres beyond the limit are charged at the car’s extra-km rate.',
      'Fuel is not included. Return the car with the fuel level agreed at handover.',
    ],
  },
  {
    title: 'Damage, accidents, tolls and fines',
    rules: [
      'You are responsible for damage caused by negligence or misuse.',
      'In case of an accident, inform us immediately.',
      'Do not leave the scene of an accident without following the legal procedure.',
      'Traffic fines and challans issued during your rental are your responsibility.',
      'Tolls and parking charges during your rental are your responsibility.',
      'FASTag toll charges are settled based on actual usage.',
    ],
  },
  {
    title: 'Returning the car',
    rules: [
      'Return the car at the agreed time and place.',
      'Late returns are charged as per the agreed rental terms.',
      'Return the car in clean condition.',
      'Missing keys or accessories will be charged.',
    ],
  },
];

export default async function Terms() {
  const s = await getSettings();
  return (
    <CustomerLayout>
      <section className="section">
        <div className="container legal-page">
          <h1 className="display page-title">Rental Terms</h1>
          <p className="sub" style={{ margin: '20px 0 40px' }}>
            The rules that apply to every self-drive rental with {s.businessName}. Prices shown on
            this website are indicative until we confirm them for your dates.
          </p>
          {sections.map((section, index) => (
            <div className="legal-section" key={section.title}>
              <h2>
                {index + 1}. {section.title}
              </h2>
              <ul>
                {section.rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </div>
          ))}
          <h2>Questions</h2>
          <p>
            Call {s.phoneNumber} or email {s.contactEmail} if anything here is unclear. We’re happy
            to go through the terms before you book.
          </p>
          <p className="legal-signoff">Drive safe. Drive responsibly.</p>
        </div>
      </section>
    </CustomerLayout>
  );
}
