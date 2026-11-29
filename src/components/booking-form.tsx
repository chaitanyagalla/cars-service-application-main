'use client';
import { useId, useState } from 'react';
import { Button, toast } from '@heroui/react';
import { SteeringLoader } from '@/components/steering-loader';
import { FieldError } from '@/components/field-error';
import { bookingSchema } from '@/lib/validation';
import {
  fieldErrorsFrom,
  focusFirstError,
  hasFieldErrors,
  networkErrorMessage,
  readApiError,
  type FieldErrors,
} from '@/lib/form-errors';

const fieldOrder = [
  'customerName',
  'customerPhone',
  'pickupLocation',
  'pickupDate',
  'returnDate',
  'notes',
] as const;
const NOTES_MAX = 500;

/** `YYYY-MM-DDTHH:mm` in the visitor's time zone, the format datetime-local inputs use. */
function localDateTime(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function readForm(form: HTMLFormElement, carId: string) {
  const data = new FormData(form);
  const get = (key: string) => String(data.get(key) ?? '').trim();
  // Unparseable dates are passed through so the schema reports them on the right field.
  const iso = (value: string) => {
    if (!value) return null;
    const date = new Date(value);
    return Number.isNaN(date.getTime()) ? value : date.toISOString();
  };
  return {
    carId,
    customerName: get('customerName'),
    customerPhone: get('customerPhone'),
    pickupLocation: get('pickupLocation'),
    pickupDate: iso(get('pickupDate')),
    returnDate: iso(get('returnDate')),
    notes: get('notes'),
  };
}

export function BookingForm({ carId }: { carId: string }) {
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  // After the first submit, fields are re-checked as the visitor corrects them.
  const [attempted, setAttempted] = useState(false);
  const [notesLength, setNotesLength] = useState(0);
  const id = useId();
  const inputId = (name: string) => `${id}-${name}`;
  const errorId = (name: string) => `${id}-${name}-error`;
  const describedBy = (name: string, hint?: string) =>
    [errors[name] ? errorId(name) : '', hint ?? ''].filter(Boolean).join(' ') || undefined;
  const control = (name: (typeof fieldOrder)[number], hint?: string) => ({
    id: inputId(name),
    name,
    'aria-invalid': errors[name] ? true : undefined,
    'aria-describedby': describedBy(name, hint),
  });

  function check(form: HTMLFormElement) {
    const payload = readForm(form, carId);
    const result = bookingSchema.safeParse(payload);
    return { payload, errors: result.success ? {} : fieldErrorsFrom(result.error) };
  }

  function showErrors(form: HTMLFormElement, next: FieldErrors, title: string, message?: string) {
    setErrors(next);
    focusFirstError(next, fieldOrder, (name) => form.elements.namedItem(name) as HTMLElement);
    const count = fieldOrder.filter((name) => next[name]).length;
    // A field we don't render (such as the car) has nowhere to show its message.
    const hidden = Object.entries(next).find(
      ([name]) => !(fieldOrder as readonly string[]).includes(name),
    );
    toast.warning(title, {
      description:
        hidden?.[1] ||
        message ||
        `${count === 1 ? '1 field needs' : `${count} fields need`} attention before we can send your enquiry.`,
      timeout: 8000,
    });
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = e.currentTarget;
    setAttempted(true);
    const { payload, errors: invalid } = check(form);
    if (hasFieldErrors(invalid)) {
      showErrors(form, invalid, 'Check your details');
      return;
    }
    setErrors({});
    setBusy(true);
    let response: Response;
    try {
      response = await fetch('/api/booking-intents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(20_000),
      });
    } catch (error) {
      toast.danger('Could not send your enquiry', {
        description: networkErrorMessage(error),
        timeout: 8000,
      });
      setBusy(false);
      return;
    }
    if (!response.ok) {
      const { message, fieldErrors } = await readApiError(response);
      if (hasFieldErrors(fieldErrors)) showErrors(form, fieldErrors, 'Check your details', message);
      else toast.danger('Could not send your enquiry', { description: message, timeout: 8000 });
      setBusy(false);
      return;
    }
    const data: unknown = await response.json().catch(() => null);
    const url =
      data && typeof data === 'object' && 'url' in data && typeof data.url === 'string'
        ? data.url
        : '';
    if (!url.startsWith('https://wa.me/')) {
      toast.danger('Could not open WhatsApp', {
        description:
          'Your enquiry may have been saved. Please message or call us directly so we can confirm.',
        timeout: 10000,
      });
      setBusy(false);
      return;
    }
    window.location.assign(url);
  }

  return (
    <form
      onSubmit={submit}
      onChange={attempted ? (e) => setErrors(check(e.currentTarget).errors) : undefined}
      className="booking-form"
      noValidate
    >
      <div className="full">
        <h3 className="booking-form-title">Your trip details</h3>
        <p className="note">
          We&apos;ll save your enquiry and open WhatsApp with these details filled in. Nothing is
          sent until you tap send.
        </p>
      </div>
      <div className="field">
        <label className="form-label" htmlFor={inputId('customerName')}>
          Your name *
        </label>
        <input
          className="input"
          {...control('customerName')}
          required
          maxLength={100}
          autoComplete="name"
          placeholder="Ravi Kumar"
        />
        <FieldError id={errorId('customerName')} message={errors.customerName} />
      </div>
      <div className="field">
        <label className="form-label" htmlFor={inputId('customerPhone')}>
          Phone number *
        </label>
        <input
          className="input"
          {...control('customerPhone')}
          required
          maxLength={20}
          type="tel"
          inputMode="tel"
          autoComplete="tel"
          placeholder="98765 43210"
        />
        <FieldError id={errorId('customerPhone')} message={errors.customerPhone} />
      </div>
      <div className="field full">
        <label className="form-label" htmlFor={inputId('pickupLocation')}>
          Pickup area *
        </label>
        <input
          className="input"
          {...control('pickupLocation')}
          required
          maxLength={120}
          autoComplete="address-level3"
          placeholder="Gachibowli, Hyderabad"
        />
        <FieldError id={errorId('pickupLocation')} message={errors.pickupLocation} />
      </div>
      <div className="field">
        <label className="form-label" htmlFor={inputId('pickupDate')}>
          Pickup date &amp; time (optional)
        </label>
        <input
          className="input"
          {...control('pickupDate', `${id}-dates-hint`)}
          type="datetime-local"
          // Set on focus, not render, so the server and browser HTML always match.
          onFocus={(e) => {
            e.currentTarget.min = localDateTime(new Date());
          }}
        />
        <FieldError id={errorId('pickupDate')} message={errors.pickupDate} />
      </div>
      <div className="field">
        <label className="form-label" htmlFor={inputId('returnDate')}>
          Return date &amp; time (optional)
        </label>
        <input
          className="input"
          {...control('returnDate', `${id}-dates-hint`)}
          type="datetime-local"
          onFocus={(e) => {
            const pickup = e.currentTarget.form?.elements.namedItem('pickupDate');
            e.currentTarget.min =
              (pickup instanceof HTMLInputElement && pickup.value) || localDateTime(new Date());
          }}
        />
        <FieldError id={errorId('returnDate')} message={errors.returnDate} />
      </div>
      <p className="note full field-hint" id={`${id}-dates-hint`}>
        Not sure of your dates yet? Leave both blank and we&apos;ll sort them out on WhatsApp.
      </p>
      <div className="field full">
        <label className="form-label" htmlFor={inputId('notes')}>
          Anything else we should know?
        </label>
        <textarea
          className="input"
          {...control('notes', `${id}-notes-count`)}
          rows={3}
          maxLength={NOTES_MAX}
          placeholder="e.g. airport pickup, outstation trip to Vijayawada"
          onInput={(e) => setNotesLength(e.currentTarget.value.length)}
        />
        <span className="field-count" id={`${id}-notes-count`}>
          {notesLength}/{NOTES_MAX} characters
        </span>
        <FieldError id={errorId('notes')} message={errors.notes} />
      </div>
      <div className="full">
        <Button className="hero-ui-btn" type="submit" isPending={busy} fullWidth>
          {busy ? <SteeringLoader label="Preparing your enquiry…" /> : 'Continue to WhatsApp →'}
        </Button>
      </div>
    </form>
  );
}
