import { z } from 'zod';
import type { Prisma } from '@prisma/client';

export const leadStatuses = [
  'NEW',
  'CONTACTED',
  'CONFIRMED',
  'COMPLETED',
  'CLOSED',
  'CANCELLED',
] as const;
export type PageInfo = { page: number; pageSize: number; total: number; totalPages: number };
export type AdminPage<T> = PageInfo & { rows: T[] };
const optionalText = (label: string, max: number) =>
  z.string().trim().max(max, `${label} must be ${max} characters or fewer.`).default('');
const optionalDate = (label: string) =>
  z.union([z.iso.date(), z.literal('')], { error: `${label} must be a valid date.` }).default('');
const querySchema = z
  .object({
    page: z.coerce
      .number({ error: 'The page number must be a whole number.' })
      .int('The page number must be a whole number.')
      .min(1, 'The page number must be 1 or more.')
      .max(1_000_000, 'That page number is too large.')
      .default(1),
    pageSize: z
      .literal('10', { error: 'The page size must be 10.' })
      .default('10')
      .transform(Number),
    q: optionalText('Search text', 120),
    id: optionalText('The reference', 60),
    status: z
      .union([z.enum(leadStatuses), z.literal('')], { error: 'Choose a status from the list.' })
      .default(''),
    carId: optionalText('The car', 60),
    actor: optionalText('Actor', 120),
    action: optionalText('Action', 40),
    entity: optionalText('Resource', 40),
    from: optionalDate('The start date'),
    to: optionalDate('The end date'),
  })
  .refine((query) => !query.from || !query.to || query.from <= query.to, {
    message: 'The end date must be on or after the start date.',
    path: ['to'],
  });
export type AdminQuery = z.infer<typeof querySchema>;
export class AdminQueryError extends Error {}
export function parseAdminQuery(params: URLSearchParams): AdminQuery {
  const result = querySchema.safeParse(Object.fromEntries(params));
  if (!result.success)
    throw new AdminQueryError(
      [...new Set(result.error.issues.map((issue) => issue.message))].join(' '),
    );
  return result.data;
}

// Submitted-date filters use India calendar days, independent of host timezone.
function submittedRange(query: AdminQuery) {
  if (!query.from && !query.to) return undefined;
  return {
    ...(query.from ? { gte: new Date(`${query.from}T00:00:00+05:30`) } : {}),
    ...(query.to ? { lt: new Date(Date.parse(`${query.to}T00:00:00+05:30`) + 86_400_000) } : {}),
  };
}
export function leadWhere(query: AdminQuery): Prisma.BookingIntentWhereInput {
  return {
    ...(query.id ? { id: query.id } : {}),
    ...(query.q
      ? {
          OR: [
            { id: { contains: query.q, mode: 'insensitive' as const } },
            { customerName: { contains: query.q, mode: 'insensitive' as const } },
            { customerPhone: { contains: query.q, mode: 'insensitive' as const } },
          ],
        }
      : {}),
    ...(query.status ? { status: query.status } : {}),
    ...(query.carId ? { carId: query.carId } : {}),
    ...(submittedRange(query) ? { createdAt: submittedRange(query) } : {}),
  };
}
export function auditWhere(query: AdminQuery): Prisma.AuditLogWhereInput {
  return {
    ...(query.actor
      ? {
          OR: [
            { userId: query.actor },
            { user: { is: { email: { contains: query.actor, mode: 'insensitive' as const } } } },
          ],
        }
      : {}),
    ...(query.action ? { action: query.action.toUpperCase() } : {}),
    ...(query.entity ? { resource: query.entity } : {}),
    ...(submittedRange(query) ? { createdAt: submittedRange(query) } : {}),
  };
}
export function queryHref(path: string, query: string, page: number) {
  const params = new URLSearchParams(query);
  params.set('page', String(page));
  return `${path}?${params}`;
}
