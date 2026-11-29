import { prisma } from './db';
import { withCarRatings } from './car-ratings';
import { locationOrderBy } from './location-names';
import {
  BRAND_NAME,
  DEFAULT_ADDRESS,
  DEFAULT_DESCRIPTION,
  DEFAULT_HEADLINE,
  DEFAULT_MAPS_URL,
  DEFAULT_PHONE,
  DEFAULT_WHATSAPP,
} from './site-copy';
export const getSettings = () =>
  prisma.siteSettings.findUnique({ where: { id: 'main' } }).then(
    (s) =>
      s ?? {
        id: 'main',
        businessName: BRAND_NAME,
        whatsappNumber: DEFAULT_WHATSAPP,
        phoneNumber: DEFAULT_PHONE,
        contactEmail: 'luxuryselfdrivecars03@gmail.com',
        address: DEFAULT_ADDRESS,
        mapsUrl: DEFAULT_MAPS_URL,
        headline: DEFAULT_HEADLINE,
        description: DEFAULT_DESCRIPTION,
      },
  );
export const getCars = async () =>
  withCarRatings(
    await prisma.car.findMany({
      where: { published: true },
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'desc' }],
    }),
  );
export const getLocations = () =>
  prisma.location.findMany({ where: { active: true }, orderBy: [...locationOrderBy] });
export const getFaqs = () =>
  prisma.faq.findMany({ where: { published: true }, orderBy: { sortOrder: 'asc' } });
export const getTestimonials = () =>
  prisma.testimonial.findMany({
    where: { published: true },
    orderBy: { createdAt: 'desc' },
    take: 9,
  });
