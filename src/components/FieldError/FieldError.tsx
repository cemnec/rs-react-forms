type FieldErrorProps = {
  message?: string;
};

export function FieldError({ message }: FieldErrorProps) {
  return (
    <p
      aria-live="polite"
      className="field-error"
      role={message ? 'alert' : undefined}
    >
      {message ?? '\u00A0'}
    </p>
  );
}
