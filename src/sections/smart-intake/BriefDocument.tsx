import type { IntakeValues } from '@/utils/validation';

const ROWS: { key: 'priority' | 'challenge' | 'outcome' | 'timeframe'; label: string }[] = [
  { key: 'priority', label: 'Priority' },
  { key: 'challenge', label: 'Business challenge' },
  { key: 'outcome', label: 'Desired outcome' },
  { key: 'timeframe', label: 'Preferred start' },
];

/** The brief as it stands. Blank lines show what is still to come. */
export function BriefDocument({ values }: { values: Partial<IntakeValues> }) {
  return (
    <dl className="grid gap-5">
      {ROWS.map(({ key, label }) => {
        const value = values[key]?.trim();
        return (
          <div key={key}>
            <dt className="text-sm font-medium text-text-soft">{label}</dt>
            <dd className="mt-1 font-semibold break-words text-text">
              {value ? (
                <span className="panel-in block whitespace-pre-line">{value}</span>
              ) : (
                <>
                  <span aria-hidden className="mt-2.5 block h-2 w-3/5 rounded-full bg-white/12" />
                  <span className="sr-only">Not answered yet</span>
                </>
              )}
            </dd>
          </div>
        );
      })}
    </dl>
  );
}
