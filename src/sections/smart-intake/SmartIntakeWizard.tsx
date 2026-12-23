import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Code, Compass, GraduationCap, Pencil, ShieldCheck, Sparkles } from 'lucide-react';
import { type ReactNode, useEffect, useRef, useState } from 'react';
import { type FieldPath, useForm, useWatch } from 'react-hook-form';
import { useEnquiry } from '@/app/providers/EnquiryContext';
import { SwapPanel } from '@/components/animations/SwapPanel';
import { Button } from '@/components/common/Button';
import { FieldError, SelectField, TextAreaField, TextField } from '@/components/forms/fields';
import { intake } from '@/content/homepage';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';
import { createEnquiryDraft } from '@/services/intakeService';
import { SECTION_IDS } from '@/utils/constants';
import { cx } from '@/utils/helpers';
import { type IntakeValues, intakeSchema } from '@/utils/validation';
import { BriefDocument } from './BriefDocument';

const STEPS: { title: string; hint: string; fields: FieldPath<IntakeValues>[] }[] = [
  {
    title: 'What would you like to work on?',
    hint: 'Choose the area closest to your current business priority.',
    fields: ['priority'],
  },
  {
    title: 'Give us a little more context.',
    hint: 'There are no perfect answers. A short description is enough to get started.',
    fields: ['challenge', 'outcome', 'timeframe'],
  },
  {
    title: 'Your starting brief is ready.',
    hint: 'Review the summary, then tell us who to reply to.',
    fields: ['name', 'email', 'company'],
  },
];
const DONE = STEPS.length;
const ICONS = [Code, Sparkles, ShieldCheck, GraduationCap, Compass];
const empty: IntakeValues = { priority: '', challenge: '', outcome: '', timeframe: '', name: '', email: '', company: '' };

function StepProgress({ step }: { step: number }) {
  const shown = Math.min(step, DONE - 1);
  return (
    <div className="mb-8">
      <p className="text-sm font-semibold text-text-soft">{step === DONE ? 'Brief complete' : `Step ${shown + 1} of ${DONE}`}</p>
      <div aria-hidden className="mt-3 grid grid-cols-3 gap-2">
        {STEPS.map(({ title }, index) => (
          <span key={title} className="h-1.5 overflow-clip rounded-full bg-white/12">
            <span
              className={cx(
                'block h-full origin-left rounded-full bg-brand transition-transform duration-700 ease-out-expo',
                index <= step ? 'scale-x-100' : 'scale-x-0',
              )}
            />
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Three guided steps that end in a structured enquiry. The wizard sends nothing
 * itself: it hands the draft to the contact form through EnquiryContext.
 */
export function SmartIntakeWizard({ aside }: { aside: ReactNode }) {
  const [step, setStep] = useState(0);
  const { setDraft } = useEnquiry();
  const scrollTo = useSmoothScroll();
  const heading = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);
  const {
    register,
    control,
    trigger,
    handleSubmit,
    formState: { errors },
  } = useForm<IntakeValues>({ resolver: zodResolver(intakeSchema), defaultValues: empty, shouldUnregister: false });
  const values = useWatch({ control });

  // Move focus with the step, but never on first render.
  useEffect(() => {
    if (!moved.current) return;
    const id = window.setTimeout(() => heading.current?.focus({ preventScroll: true }), 220);
    return () => window.clearTimeout(id);
  }, [step]);

  const goTo = (next: number) => {
    moved.current = true;
    setStep(next);
  };
  const next = async () => {
    if (await trigger(STEPS[step].fields, { shouldFocus: true })) goTo(step + 1);
  };
  const finish = handleSubmit((complete) => {
    setDraft(createEnquiryDraft(complete));
    goTo(DONE);
  });

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
      <div className="flex flex-col justify-between gap-12">
        {aside}
        {/* Mirrors the summary in step 3, so assistive tech skips it. */}
        <div aria-hidden className="glass hidden -rotate-2 p-8 lg:block">
          <p className="font-title mb-6 text-xl">Your business brief</p>
          <BriefDocument values={values} />
        </div>
      </div>

      <form
        noValidate
        aria-label="Business brief"
        onSubmit={(event) => {
          event.preventDefault();
          void (step === DONE - 1 ? finish() : next());
        }}
        className="panel self-start p-6 sm:p-10 lg:min-h-[43rem]"
      >
        <StepProgress step={step} />
        <SwapPanel panelKey={step}>
          <h3 ref={heading} tabIndex={-1} className="font-display text-heading outline-none">
            {step === DONE ? 'Your brief is prepared.' : STEPS[step].title}
          </h3>
          <p className="mt-2 text-text-soft">
            {step === DONE
              ? 'It has been added to the contact form below. Nothing is sent until you submit that form.'
              : STEPS[step].hint}
          </p>

          {step === 0 && (
            <fieldset className="mt-7" aria-describedby={errors.priority ? 'intake-priority-error' : undefined}>
              <legend className="sr-only">Business priority</legend>
              <div className="grid gap-2.5">
                {intake.priorities.map(({ value, hint }, index) => {
                  const Icon = ICONS[index];
                  return (
                    <label
                      key={value}
                      className="group flex cursor-pointer items-center gap-4 rounded-2xl border border-edge p-4 transition-colors duration-200 hover:border-brand-soft has-checked:border-brand has-checked:bg-white/6 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
                    >
                      <input type="radio" value={value} className="peer sr-only" {...register('priority')} />
                      <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-white/12 text-brand-soft transition-colors group-has-checked:bg-brand group-has-checked:text-white">
                        <Icon aria-hidden className="size-5" />
                      </span>
                      <span className="grow">
                        <span className="block font-semibold">{value}</span>
                        <span className="block text-sm text-text-soft">{hint}</span>
                      </span>
                      <span
                        aria-hidden
                        className="size-5 shrink-0 rounded-full border-2 border-text-soft/50 transition-[border-width,border-color] duration-200 group-has-checked:border-[6px] group-has-checked:border-brand"
                      />
                    </label>
                  );
                })}
              </div>
              <FieldError id="intake-priority-error" message={errors.priority?.message} />
            </fieldset>
          )}

          {step === 1 && (
            <div className="mt-7 grid gap-6 sm:grid-cols-2">
              <TextAreaField
                id="intake-challenge"
                label="What is the main challenge?"
                required
                placeholder="For example: our teams spend too much time on manual reporting, and our systems don't share information."
                error={errors.challenge?.message}
                className="sm:col-span-2"
                {...register('challenge')}
              />
              <SelectField
                id="intake-outcome"
                label="What outcome matters most?"
                required
                placeholder="Choose an outcome"
                options={intake.outcomes}
                error={errors.outcome?.message}
                {...register('outcome')}
              />
              <SelectField
                id="intake-timeframe"
                label="Preferred starting timeframe"
                required
                placeholder="Select a timeframe"
                options={intake.timeframes}
                error={errors.timeframe?.message}
                {...register('timeframe')}
              />
            </div>
          )}

          {step === 2 && (
            <div className="mt-7">
              <div className="rounded-2xl bg-white/6 p-5">
                <BriefDocument values={values} />
                <Button variant="outline" className="mt-5 min-h-11 px-4 py-2" onClick={() => goTo(0)}>
                  <Pencil aria-hidden className="size-4" />
                  Edit my brief
                </Button>
              </div>
              <div className="mt-7 grid gap-6 sm:grid-cols-2">
                <TextField id="intake-name" label="Full name" required autoComplete="name" error={errors.name?.message} {...register('name')} />
                <TextField
                  id="intake-email"
                  label="Business email"
                  type="email"
                  required
                  autoComplete="email"
                  error={errors.email?.message}
                  {...register('email')}
                />
                <TextField
                  id="intake-company"
                  label="Company / organisation"
                  autoComplete="organization"
                  error={errors.company?.message}
                  className="sm:col-span-2"
                  {...register('company')}
                />
              </div>
            </div>
          )}

          {step === DONE && (
            <div className="mt-7 rounded-2xl bg-white/6 p-5">
              <BriefDocument values={values} />
            </div>
          )}

          <div className="mt-8 flex flex-col-reverse gap-3 xs:flex-row xs:items-center xs:justify-between">
            {step > 0 && step < DONE && (
              <Button variant="outline" onClick={() => goTo(step - 1)}>
                <ArrowLeft aria-hidden className="size-4" />
                Back
              </Button>
            )}
            {step === DONE && (
              <Button variant="outline" onClick={() => goTo(0)}>
                <Pencil aria-hidden className="size-4" />
                Edit my brief
              </Button>
            )}
            {step < DONE ? (
              <Button type="submit" icon="forward" className="xs:ml-auto">
                {step === 0 ? 'Continue' : step === 1 ? 'Review my brief' : 'Prepare my enquiry'}
              </Button>
            ) : (
              <Button icon="forward" onClick={() => scrollTo(SECTION_IDS.contact, 'contact-name')}>
                Continue to contact form
              </Button>
            )}
          </div>
        </SwapPanel>
      </form>
    </div>
  );
}
