import { loadEnvConfig } from '@next/env';
import { PrismaClient } from '@prisma/client';
import { createInterface } from 'node:readline/promises';
import { stdin as input, stdout as output } from 'node:process';
import { hashPassword, PASSWORD_MAX_BYTES, PASSWORD_MIN_LENGTH } from '../src/lib/passwords';
import { userCreateSchema } from '../src/lib/validation';

// Load .env.local (and the other .env files) the same way Next.js does;
// `dotenv/config` only reads `.env`, which this project doesn't use.
loadEnvConfig(process.cwd(), process.env.NODE_ENV !== 'production');
const prisma = new PrismaClient();
async function main() {
  try {
    if (await prisma.adminUser.count({ where: { active: true } })) {
      throw new Error(
        'An active admin already exists. Use Admin > Staff Users to assign additional admin credentials.',
      );
    }
    const io = createInterface({ input, output });
    let email: string;
    let name: string;
    let password: string;
    let confirmation: string;
    try {
      email = (await io.question('Admin email: ')).trim().toLowerCase();
      name = (await io.question('Admin name: ')).trim();
      // Typed passwords are shown on screen; clear the terminal afterwards if others can see it.
      password = await io.question(
        `Password (${PASSWORD_MIN_LENGTH}+ characters, max ${PASSWORD_MAX_BYTES} UTF-8 bytes): `,
      );
      confirmation = await io.question('Confirm password: ');
    } finally {
      io.close();
    }
    if (password !== confirmation) throw new Error('Passwords do not match');
    const parsed = userCreateSchema.safeParse({ email, name, password, active: true });
    if (!parsed.success)
      throw new Error(
        `Use a valid email/name and a password with ${PASSWORD_MIN_LENGTH}+ characters, at most ${PASSWORD_MAX_BYTES} UTF-8 bytes.`,
      );
    await prisma.adminUser.create({
      data: {
        email,
        name,
        passwordHash: await hashPassword(password),
        role: 'ADMIN',
      },
    });
    console.log('Admin created. Sign in at /admin/login with the credentials you assigned.');
  } finally {
    await prisma.$disconnect();
  }
}
main().catch((error) => {
  // Prisma errors can contain connection details; only display intentional validation messages.
  if (error instanceof Error && !error.name.startsWith('Prisma')) console.error(error.message);
  // The error class name (e.g. PrismaClientInitializationError) is safe to show and aids diagnosis.
  else
    console.error(
      `Unable to create admin (${error instanceof Error ? error.name : 'unknown error'}). Check database connectivity and existing accounts.`,
    );
  process.exitCode = 1;
});
