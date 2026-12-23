import { zodResolver } from '@hookform/resolvers/zod';
import { Check, CircleAlert, Copy, LoaderCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useSearchParams } from 'react-router';
import { useEnquiry } from '@/app/providers/EnquiryContext';
import { Button } from '@/components/common/Button';
import { getServiceBySlug } from '@/content/services';
import { business } from '@/content/siteConfig';
import { isApiConfigured } from '@/services/apiClient';
import { describeSubmitError, formatEnquiry, submitEnquiry } from '@/services/contactService';
import type { Enquiry } from '@/types/contact';
import { enquiryServices } from '@/utils/constants';
import { type ContactValues, contactSchema } from '@/utils/validation';
import { SelectField, TextAreaField, TextField } from './fields';

type Status =
  | { state: 'idle' }
  | { state: 'sent' }
  | { state: 'failed'; message: string }
  /** Valid enquiry, but there is no API to deliver it to. */
  | { state: 'undelivered'; enquiry: Enquiry };

const empty: ContactValues = { name: '', company: '', email: '', phone: '', service: '', message: '' };

function CopyEnquiry({ enquiry }: { enquiry: Enquiry }) {
  const [result, setResult] = useState<'idle' | 'copied' | 'failed'>('idle');
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(formatEnquiry(enquiry));
      setResult('copied');
    } catch {
      setResult('failed');
    }
  };
  return (
    <div className="mt-4 flex flex-wrap items-center gap-3">
      <Button variant="outline" onClick={copy} className="min-h-11 px-5 py-2">
        {result === 'copied' ? <Check aria-hidden className="size-4" /> : <Copy aria-hidden className="size-4" />}
        {result === 'copied' ? 'Copied' : 'Copy my enquiry'}
      </Button>
      {business.email && (
        <a
          className="font-semibold text-brand-soft underline underline-offset-4"
          href={`mailto:${business.email}?subject=${encodeURIComponent(`Enquiry: ${enquiry.service}`)}&body=${encodeURIComponent(formatEnquiry(enquiry))}`}
        >
          Send it by email
        </a>
      )}
      <span aria-live="polite" className="text-sm">
        {result === 'failed' && 'Copying was blocked by the browser. You can still select the text in the form.'}
      </span>
    </div>
  );
}

/** Main enquiry form. Takes over the draft from Smart Intake, or ?service= from a link. */
export function ContactForm() {
  const { draft, setDraft } = useEnquiry();
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState<Status>({ state: 'idle' });
  const statusRef = useRef<HTMLDivElement>(null);
  const {
    register,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({ resolver: zodResolver(contactSchema), defaultValues: empty });

  const linkedService = getServiceBySlug(searchParams.get('service') ?? undefined)?.name;
  useEffect(() => {
    if (linkedService) setValue('service', linkedService);
  }, [linkedService, setValue]);

  useEffect(() => {
    if (!draft) return;
    const { name = '', company = '', email = '', service = '', message = '' } = draft;
    reset({ ...empty, name, company, email, service, message });
    setStatus({ state: 'idle' });
  }, [draft, reset]);

  useEffect(() => {
    if (status.state !== 'idle') statusRef.current?.focus();
  }, [status]);

  const onSubmit = async (values: ContactValues) => {
    const enquiry: Enquiry = { ...values, source: draft?.source ?? 'contact-form', intake: draft?.intake };
    if (!isApiConfigured) {
      setStatus({ state: 'undelivered', enquiry });
      return;
    }
    setStatus({ state: 'idle' });
    try {
      await submitEnquiry(enquiry);
      reset(empty);
      setDraft(null);
      setStatus({ state: 'sent' });
    } catch (error) {
      setStatus({ state: 'failed', message: describeSubmitError(error) });
    }
  };

  if (status.state === 'sent') {
    return (
      <div ref={statusRef} tabIndex={-1} role="status" className="panel p-8 outline-none sm:p-12">
        <span className="grid size-14 place-items-center rounded-full bg-aca text-white">
          <Check aria-hidden className="size-7" />
        </span>
        <h3 className="font-display mt-6 text-heading">Your enquiry has been sent.</h3>
        <p className="mt-3 text-text-soft">Thank you. The SK Labs team will reply to the email address you gave.</p>
        <Button variant="outline" className="mt-7" onClick={() => setStatus({ state: 'idle' })}>
          Send another enquiry
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      aria-label="Business enquiry"
      onSubmit={handleSubmit(onSubmit)}
      className="panel p-6 sm:p-10"
    >
      {!isApiConfigured && (
        <p className="mb-7 rounded-xl bg-white/8 px-4 py-3 text-sm leading-relaxed text-text">
          <strong className="font-semibold">Online delivery is not connected yet.</strong> You can complete and copy your
          enquiry, but this form cannot send it.
        </p>
      )}
      <div className="grid gap-x-5 gap-y-6 sm:grid-cols-2">
        <TextField id="contact-name" label="Your name" required autoComplete="name" error={errors.name?.message} {...register('name')} />
        <TextField
          id="contact-company"
          label="Company"
          autoComplete="organization"
          error={errors.company?.message}
          {...register('company')}
        />
        <TextField
          id="contact-email"
          label="Business email"
          type="email"
          required
          autoComplete="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <TextField id="contact-phone" label="Phone" type="tel" autoComplete="tel" error={errors.phone?.message} {...register('phone')} />
        <SelectField
          id="contact-service"
          label="What can we help you with?"
          required
          placeholder="Select a service"
          options={enquiryServices}
          error={errors.service?.message}
          className="sm:col-span-2"
          {...register('service')}
        />
        <TextAreaField
          id="contact-message"
          label="Tell us about your requirement"
          placeholder="What are you looking to build, transform, secure or learn?"
          error={errors.message?.message}
          className="sm:col-span-2"
          {...register('message')}
        />
      </div>

      <div ref={statusRef} tabIndex={-1} aria-live="polite" className="outline-none">
        {status.state === 'failed' && (
          <p className="mt-6 flex items-start gap-2.5 rounded-xl border border-danger/40 bg-danger/5 p-4 text-danger">
            <CircleAlert aria-hidden className="mt-0.5 size-5 shrink-0" />
            {status.message}
          </p>
        )}
        {status.state === 'undelivered' && (
          <div className="mt-6 rounded-xl border border-brand/35 bg-white/6 p-5">
            <p className="font-semibold">Your enquiry is complete, but it has not been sent.</p>
            <p className="mt-1 text-text-soft">This website is not connected to an enquiry service yet. Copy your enquiry to keep it.</p>
            <CopyEnquiry enquiry={status.enquiry} />
          </div>
        )}
      </div>

      <div className="mt-8 flex flex-col gap-5 sm:flex-row sm:items-center">
        <Button type="submit" icon={isSubmitting ? undefined : 'out'} disabled={isSubmitting} className="shrink-0">
          {isSubmitting && <LoaderCircle aria-hidden className="size-4.5 animate-spin" />}
          {isSubmitting ? 'Sending…' : isApiConfigured ? 'Send enquiry' : 'Prepare enquiry'}
        </Button>
        <p className="text-sm leading-relaxed text-text-soft">
          We use these details only to respond to your enquiry. See the{' '}
          <Link to="/privacy-policy" className="font-medium text-brand-soft underline underline-offset-4">
            Privacy Policy
          </Link>
          .
        </p>
      </div>
    </form>
  );
}
