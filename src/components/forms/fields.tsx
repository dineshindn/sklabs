import { CircleAlert, ChevronDown } from 'lucide-react';
import type { InputHTMLAttributes, ReactNode, Ref, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react';
import { cx } from '@/utils/helpers';

const control =
  'w-full rounded-xl border bg-white/6 px-4 text-base text-text transition-[border-color,background-color,box-shadow] duration-200 ' +
  'placeholder:text-text-soft/80 hover:border-brand-soft focus:border-brand focus:bg-ink-900 focus:outline-2 focus:outline-offset-0 focus:outline-ice/60';

export function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null;
  return (
    <p id={id} className="mt-2 flex items-start gap-1.5 text-sm font-medium text-danger">
      <CircleAlert aria-hidden className="mt-0.5 size-4 shrink-0" />
      {message}
    </p>
  );
}

interface FieldProps {
  id: string;
  label: string;
  error?: string;
  required?: boolean;
  className?: string;
}

function Field({ id, label, error, required, className, children }: FieldProps & { children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-base font-semibold text-text">
        {label}
        {!required && <span className="font-normal text-text-soft"> (optional)</span>}
      </label>
      {children}
      <FieldError id={`${id}-error`} message={error} />
    </div>
  );
}

const aria = ({ id, error, required }: FieldProps) => ({
  id,
  'aria-invalid': error ? true : undefined,
  'aria-describedby': error ? `${id}-error` : undefined,
  'aria-required': required || undefined,
});
const borderFor = (error?: string) => (error ? 'border-danger' : 'border-white/38');

export function TextField({
  label,
  error,
  required,
  className,
  ref,
  ...input
}: FieldProps & InputHTMLAttributes<HTMLInputElement> & { ref?: Ref<HTMLInputElement> }) {
  const field = { id: input.id, label, error, required };
  return (
    <Field {...field} className={className}>
      <input ref={ref} {...input} {...aria(field)} className={cx(control, borderFor(error), 'h-13')} />
    </Field>
  );
}

export function TextAreaField({
  label,
  error,
  required,
  className,
  ref,
  ...textarea
}: FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement> & { ref?: Ref<HTMLTextAreaElement> }) {
  const field = { id: textarea.id, label, error, required };
  return (
    <Field {...field} className={className}>
      <textarea ref={ref} rows={4} {...textarea} {...aria(field)} className={cx(control, borderFor(error), 'min-h-32 py-3.5 leading-relaxed')} />
    </Field>
  );
}

export function SelectField({
  label,
  error,
  required,
  className,
  placeholder,
  options,
  ref,
  ...select
}: FieldProps &
  SelectHTMLAttributes<HTMLSelectElement> & { placeholder: string; options: readonly string[]; ref?: Ref<HTMLSelectElement> }) {
  const field = { id: select.id, label, error, required };
  return (
    <Field {...field} className={className}>
      <div className="relative">
        <select ref={ref} {...select} {...aria(field)} className={cx(control, borderFor(error), 'h-13 appearance-none pr-11')}>
          <option value="">{placeholder}</option>
          {options.map((option) => (
            <option key={option}>{option}</option>
          ))}
        </select>
        <ChevronDown aria-hidden className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-text-soft" />
      </div>
    </Field>
  );
}
