import bcrypt from 'bcryptjs';
import { PASSWORD_MAX_BYTES, PASSWORD_MIN_LENGTH, validNewPassword } from './password-rules';

export { PASSWORD_MAX_BYTES, PASSWORD_MIN_LENGTH, validNewPassword };
export function hashPassword(password: string) {
  if (!validNewPassword(password))
    throw new Error(
      `Use at least ${PASSWORD_MIN_LENGTH} characters and no more than ${PASSWORD_MAX_BYTES} UTF-8 bytes`,
    );
  return bcrypt.hash(password, 12);
}
// Keep missing-account checks as expensive as existing-account checks.
const DUMMY_PASSWORD_HASH = '$2b$12$8ZB5GQDv9o9S1dn7knxT4eWH53A7Q8K5jQcQxFtXhaX0F6LhfxIfK';
export function verifyPassword(password: string, passwordHash?: string) {
  return bcrypt.compare(password, passwordHash || DUMMY_PASSWORD_HASH);
}
