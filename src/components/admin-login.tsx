'use client';
import { useId, useState } from 'react';
import { Button, toast } from '@heroui/react';
import { Eye, EyeOff } from 'lucide-react';
import { SteeringLoader } from '@/components/steering-loader';
export function AdminLogin() {
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const passwordId = useId();
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    setBusy(true);
    const form = new FormData(e.currentTarget);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.get('email'), password: form.get('password') }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not sign in');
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
      className="panel admin-login-panel"
      style={{ maxWidth: 440, margin: '80px auto', padding: 34 }}
    >
      <h1 className="display" style={{ fontSize: 38, marginBottom: 7 }}>
        Admin Sign In
      </h1>
      <p className="note" style={{ marginBottom: 25 }}>
        Use the email and password assigned by your administrator.
      </p>
      <label className="field">
        <span className="form-label">Email</span>
        <input
          className="input"
          name="email"
          type="email"
          required
          autoComplete="username"
          maxLength={255}
        />
      </label>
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
      </div>
      <Button className="hero-ui-btn" type="submit" fullWidth isPending={busy}>
        {busy ? <SteeringLoader label="Signing in…" /> : 'Sign In'}
      </Button>
    </form>
  );
}
