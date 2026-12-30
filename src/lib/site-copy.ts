// Default customer-facing copy. Admin settings override these once saved.
export const BRAND_NAME = 'Luxury Self Drive Cars';
// Other names people use for the business, such as the domain name. Listed in structured data
// so Google can connect searches for them to this site.
export const BRAND_ALIASES = ['LuxuryCarsHyd', 'Luxury Cars Hyd', 'luxurycarshyd.in'];

export const DEFAULT_HEADLINE = 'Freedom to drive. On your own schedule.';
export const DEFAULT_DESCRIPTION =
  'Self-drive car rentals in Hyderabad with clear daily rates and pickup or doorstep delivery.';

// Older defaults still stored in existing databases. The home page treats them like the
// current default so it keeps showing the designed hero until settings are updated.
export const LEGACY_HEADLINES = ['Drive Your Way. No Deposit.'];

export const usesDefaultHeadline = (headline: string) =>
  headline === DEFAULT_HEADLINE || LEGACY_HEADLINES.includes(headline);

export const MIN_DRIVER_AGE = 21;

// Contact defaults from the business's rental sheet and Instagram bio.
export const DEFAULT_PHONE = '+91 88977 04291';
export const DEFAULT_WHATSAPP = '918897704291';
export const DEFAULT_MAPS_URL = 'https://maps.app.goo.gl/Tw7nMhXY1pkKXBHr5';
// Shown on the reviews section. Update it when the Google Business Profile rating changes.
export const GOOGLE_RATING = 5.0;
// Matches the Google Business listing, so name and address stay consistent for local search.
export const DEFAULT_ADDRESS =
  'Sai Baba Temple, Press Colony, Mansoorabad, Hyderabad, Telangana 500068';
export const INSTAGRAM_HANDLE = 'luxurycarshyderbad';
export const INSTAGRAM_URL = `https://www.instagram.com/${INSTAGRAM_HANDLE}/`;

// Contact values that came with the original site template, replaced by the defaults above.
export const LEGACY_PHONES = ['+91 97000 93666'];
export const LEGACY_WHATSAPP_NUMBERS = ['919700093666'];
export const LEGACY_ADDRESSES = ['Vanasthalipuram, Hyderabad'];
export const LEGACY_MAPS_URLS = [
  'https://www.google.com/maps/search/?api=1&query=Vanasthalipuram+Hyderabad',
];
