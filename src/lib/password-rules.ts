// Browser-safe password rules, shared by forms and the server. Hashing stays in passwords.ts.
export const PASSWORD_MIN_LENGTH = 11;
// bcrypt ignores everything after 72 bytes, so longer passwords are rejected instead of truncated.
export const PASSWORD_MAX_BYTES = 72;
const encoder = new TextEncoder();
export function passwordByteLength(password: string) {
  return encoder.encode(password).byteLength;
}
export function validNewPassword(password: string) {
  return (
    password.length >= PASSWORD_MIN_LENGTH && passwordByteLength(password) <= PASSWORD_MAX_BYTES
  );
}
export const passwordRuleMessage = `Use at least ${PASSWORD_MIN_LENGTH} characters (up to ${PASSWORD_MAX_BYTES} bytes).`;
