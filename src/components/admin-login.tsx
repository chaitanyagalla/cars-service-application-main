'use client';
import { useId, useState } from 'react';
import { Button, toast } from '@heroui/react';
import { Eye, EyeOff } from 'lucide-react';
import { SteeringLoader } from '@/components/steering-loader';
import { FieldError } from '@/components/field-error';
import { loginSchema } from '@/lib/validation';
import {
  fieldErrorsFrom,
  focusFirstError,
  hasFieldErrors,
  networkErrorMessage,
  readApiError,
  type FieldErrors,
} from '@/lib/form-errors';

const fieldOrder = ['email', 'password'] as const;

export function AdminLogin() {
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [attempted, setAttempted] = useState(false);
  const id = useId();
  const emailId = `${id}-email`;
  const passwordId = `${id}-password`;

  function check(form: HTMLFormElement) {
    const data = new FormData(form);
    const payload = {
      email: String(data.get('email') ?? ''),
      password: String(data.get('password') ?? ''),
    };
    const result = loginSchema.safeParse(payload);
    return { payload, errors: result.success ? {} : fieldErrorsFrom(result.error) };
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    setAttempted(true);
    const { payload, errors: invalid } = check(form);
    setErrors(invalid);
    if (hasFieldErrors(invalid)) {
      focusFirstError(invalid, fieldOrder, (name) => form.elements.namedItem(name) as HTMLElement);
      return;
    }
    setBusy(true);
    try {
      let res: Response;
      try {
        res = await fetch('/api/auth/login', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(20_000),
        });
      } catch (error) {
        throw new Error(networkErrorMessage(error));
      }
      if (!res.ok) throw new Error((await readApiError(res)).message);
      window.location.assign('/admin');
    } catch (err) {
      toast.danger('Could not sign in', {
        description: err instanceof Error ? err.message : 'Please try again.',
        timeout: 8000,
      });
      setBusy(false);
    }
  }
  return (
    <form
      onSubmit={submit}
      onChange={attempted ? (e) => setErrors(check(e.currentTarget).errors) : undefined}
      noValidate
      className="panel admin-login-panel"
      style={{ maxWidth: 440, margin: '80px auto', padding: 34 }}
    >
      <h1 className="display" style={{ fontSize: 38, marginBottom: 7 }}>
        Admin Sign In
      </h1>
      <p className="note" style={{ marginBottom: 25 }}>
        Use the email and password assigned by your administrator.
      </p>
      <div className="field">
        <label className="form-label" htmlFor={emailId}>
          Email
        </label>
        <input
          className="input"
          id={emailId}
          name="email"
          type="email"
          required
          autoComplete="username"
          maxLength={255}
          aria-invalid={errors.email ? true : undefined}
          aria-describedby={errors.email ? `${emailId}-error` : undefined}
        />
        <FieldError id={`${emailId}-error`} message={errors.email} />
      </div>
      <div className="field" style={{ margin: '17px 0' }}>
        <label className="form-label" htmlFor={passwordId}>
          Password
        </label>
        <div className="password-field">
          <input
            className="input"
            id={passwordId}
            name="password"
            type={showPassword ? 'text' : 'password'}
            required
            maxLength={128}
            autoComplete="current-password"
            aria-invalid={errors.password ? true : undefined}
            aria-describedby={errors.password ? `${passwordId}-error` : undefined}
          />
          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword((shown) => !shown)}
            aria-label={showPassword ? 'Hide password' : 'Show password'}
            aria-controls={passwordId}
            title={showPassword ? 'Hide password' : 'Show password'}
          >
            {showPassword ? (
              <EyeOff size={19} aria-hidden="true" />
            ) : (
              <Eye size={19} aria-hidden="true" />
            )}
          </button>
        </div>
        <FieldError id={`${passwordId}-error`} message={errors.password} />
      </div>
      <Button className="hero-ui-btn" type="submit" fullWidth isPending={busy}>
        {busy ? <SteeringLoader label="Signing in…" /> : 'Sign In'}
      </Button>
    </form>
  );
}
