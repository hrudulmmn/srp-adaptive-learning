import { useId } from 'react';

export function Field({ label, hint, error, htmlFor, children, className = '' }) {
  return (
    <div className={`space-y-1.5 ${className}`}>
      {label && (
        <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink">
          {label}
        </label>
      )}
      {children}
      {hint && !error && <p className="text-xs text-muted">{hint}</p>}
      {error && (
        <p className="text-xs font-medium text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function Input({ label, hint, error, className = '', wrapperClassName = '', id, ...props }) {
  const autoId = useId();
  const fieldId = id || autoId;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={fieldId} className={wrapperClassName}>
      <input id={fieldId} className={`field ${className}`} {...props} />
    </Field>
  );
}

export function Textarea({ label, hint, error, className = '', wrapperClassName = '', id, rows = 3, ...props }) {
  const autoId = useId();
  const fieldId = id || autoId;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={fieldId} className={wrapperClassName}>
      <textarea id={fieldId} rows={rows} className={`field resize-y ${className}`} {...props} />
    </Field>
  );
}

export function Select({ label, hint, error, className = '', wrapperClassName = '', id, children, ...props }) {
  const autoId = useId();
  const fieldId = id || autoId;
  return (
    <Field label={label} hint={hint} error={error} htmlFor={fieldId} className={wrapperClassName}>
      <select id={fieldId} className={`field ${className}`} {...props}>
        {children}
      </select>
    </Field>
  );
}
