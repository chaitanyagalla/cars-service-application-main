import { CircleAlert } from 'lucide-react';

/** The message under an invalid field. Link it to the input with `aria-describedby={id}`. */
export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <span className="field-error" id={id}>
      <CircleAlert size={14} aria-hidden="true" />
      <span>{message}</span>
    </span>
  );
}
