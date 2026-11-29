import { DEFAULT_ADDRESS, MIN_DRIVER_AGE } from '../src/lib/site-copy';

// Customer FAQs, based on the business's rental rules. The first five appear on the home page.
export const faqs: [question: string, answer: string][] = [
  [
    'What documents do I need to rent a car?',
    'A valid driving licence and an Aadhaar card or another valid government ID. We verify the original documents before the car is delivered.',
  ],
  [
    'Is there a security deposit?',
    'Yes. The deposit depends on the car and is paid before the car is delivered. We confirm the exact amount with your quote.',
  ],
  [
    'How do I book a car?',
    'Choose a car and send us your dates on WhatsApp or through the enquiry form. We confirm availability and the final price, and your booking is confirmed once the advance payment is made. Enquiring is free and does not reserve the car.',
  ],
  [
    'How many kilometres are included?',
    'Every package includes a daily kilometre limit, shown on each car’s page. Kilometres beyond the limit are charged at that car’s extra-km rate.',
  ],
  [
    'Is fuel included in the rental price?',
    'No. Fuel is paid by you, and the car must be returned with the fuel level agreed at handover.',
  ],
  ['What is the minimum age to rent a car?', `Drivers must be ${MIN_DRIVER_AGE} years or older.`],
  [
    'Can someone else drive the car?',
    'Only the registered customer or drivers we have approved may drive the car. Tell us about any additional drivers when you book.',
  ],
  [
    'What if I need the car for longer, or return it late?',
    'Ask us to approve an extension before your booking ends. Late returns are charged at the car’s extra-hour rate.',
  ],
  [
    'Can I cancel my booking?',
    'Yes, but cancellation charges may apply. Ask us about the cancellation terms for your booking before you pay the advance.',
  ],
  [
    'Can I take the car outside Hyderabad?',
    'Only with our approval. Share your route before booking so we can confirm whether the trip is allowed.',
  ],
  [
    'What happens if the car is damaged or I have an accident?',
    'Inform us immediately and follow the legal procedure. Do not leave the scene. You are responsible for damage caused by negligence or misuse.',
  ],
  [
    'Who pays traffic fines and challans?',
    'Any fines or challans issued during your rental period are your responsibility.',
  ],
  [
    'Can I smoke in the car?',
    'No. Smoking is not allowed inside the car, and it should be returned in clean condition. Missing keys or accessories are charged.',
  ],
  [
    'Where is your office?',
    `Our office is at ${DEFAULT_ADDRESS}. We can also deliver the car to many areas across Hyderabad. See our delivery locations, or ask us about your area.`,
  ],
  [
    'Can I get a car at the airport?',
    'Contact us to check delivery availability at Rajiv Gandhi International Airport.',
  ],
];

// Questions from the original sample seed, replaced by the list above.
export const legacyFaqQuestions = [
  'Is there really zero security deposit?',
  'What is the kilometer limit and extra km charges?',
  'What are the extra hour charges?',
  'How can I book a car?',
  'Is fuel included in the rental cost?',
  'Can I book a car for an airport pickup?',
];
