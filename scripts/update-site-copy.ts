import { loadEnvConfig } from '@next/env';
import { lookup, Resolver } from 'node:dns/promises';
import { PrismaClient } from '@prisma/client';
import { faqs, legacyFaqQuestions } from '../prisma/faq-content';
import {
  BRAND_NAME,
  DEFAULT_ADDRESS,
  DEFAULT_DESCRIPTION,
  DEFAULT_HEADLINE,
  DEFAULT_MAPS_URL,
  DEFAULT_PHONE,
  DEFAULT_WHATSAPP,
  LEGACY_ADDRESSES,
  LEGACY_HEADLINES,
  LEGACY_MAPS_URLS,
  LEGACY_PHONES,
  LEGACY_WHATSAPP_NUMBERS,
} from '../src/lib/site-copy';

// One-off, repeatable copy update for databases seeded before the rental rules were added.
// Only content that still matches the old sample text is replaced; admin edits are kept.
const legacyBusinessNames = ['Universal Self Drive Cars'];
const legacyDescriptions = [
  'Self-drive cars in Hyderabad. Zero security deposit and convenient doorstep delivery.',
];

// Same session-only Neon DNS fallback as scripts/local-dev.cjs.
async function resolveNeonHosts() {
  for (const key of ['DATABASE_URL', 'DATABASE_URL_POOLED']) {
    const value = process.env[key];
    if (!value) continue;
    const url = new URL(value);
    if (!url.hostname.endsWith('.neon.tech')) continue;
    try {
      await lookup(url.hostname);
    } catch (error) {
      const code = (error as NodeJS.ErrnoException).code ?? '';
      if (!['ENOTFOUND', 'EAI_AGAIN'].includes(code)) throw error;
      const resolver = new Resolver({ timeout: 2000, tries: 2 });
      resolver.setServers(['8.8.8.8', '1.1.1.1']);
      const [address] = await resolver.resolve4(url.hostname);
      const endpoint = url.hostname.split('.')[0].replace(/-pooler$/, '');
      const options = url.searchParams.get('options');
      url.hostname = address;
      url.searchParams.set(
        'options',
        options ? `${options} endpoint=${endpoint}` : `endpoint=${endpoint}`,
      );
      process.env[key] = url.toString();
    }
  }
}

async function main() {
  loadEnvConfig(process.cwd(), process.env.NODE_ENV !== 'production');
  await resolveNeonHosts();
  const prisma = new PrismaClient({ log: [] });
  try {
    const result = await prisma.$transaction(async (tx) => {
      const removed = await tx.faq.deleteMany({ where: { question: { in: legacyFaqQuestions } } });
      const existing = new Set(
        (await tx.faq.findMany({ select: { question: true } })).map((faq) => faq.question),
      );
      const added = await tx.faq.createMany({
        data: faqs
          .map(([question, answer], sortOrder) => ({ question, answer, sortOrder }))
          .filter((faq) => !existing.has(faq.question)),
      });
      // Each setting is replaced only while it still holds an old template value.
      const replacements = [
        { field: 'businessName', legacy: legacyBusinessNames, value: BRAND_NAME },
        { field: 'headline', legacy: LEGACY_HEADLINES, value: DEFAULT_HEADLINE },
        { field: 'description', legacy: legacyDescriptions, value: DEFAULT_DESCRIPTION },
        { field: 'phoneNumber', legacy: LEGACY_PHONES, value: DEFAULT_PHONE },
        { field: 'whatsappNumber', legacy: LEGACY_WHATSAPP_NUMBERS, value: DEFAULT_WHATSAPP },
        { field: 'mapsUrl', legacy: LEGACY_MAPS_URLS, value: DEFAULT_MAPS_URL },
        { field: 'address', legacy: LEGACY_ADDRESSES, value: DEFAULT_ADDRESS },
      ] as const;
      let settings = 0;
      for (const { field, legacy, value } of replacements) {
        const updated = await tx.siteSettings.updateMany({
          where: { id: 'main', [field]: { in: legacy } },
          data: { [field]: value },
        });
        settings += updated.count;
      }
      return { removed, added, settings };
    });
    console.log(
      `Removed ${result.removed.count} old sample FAQs, added ${result.added.count} new FAQs, updated ${result.settings} site setting(s).`,
    );
    console.log('Review FAQs at /admin/faqs and settings at /admin/settings.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error: { code?: string; name?: string }) => {
  // Connection errors can contain credentials; keep them out of terminal output.
  console.error(
    `Copy update failed (${error.code || error.name}). Check your database connection and environment settings.`,
  );
  process.exitCode = 1;
});
