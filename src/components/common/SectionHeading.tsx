import type { ReactNode } from 'react';
import { Reveal } from '@/components/animations/Reveal';
import { WordRise } from '@/components/animations/WordRise';
import { cx } from '@/utils/helpers';

interface SectionHeadingProps {
  id?: string;
  /** The second line takes the accent colour. */
  lines: readonly string[];
  lead?: ReactNode;
  as?: 'h1' | 'h2';
  className?: string;
}

/** Two-line section title, with an optional lead paragraph beneath. */
export function SectionHeading({ id, lines, lead, as: Tag = 'h2', className }: SectionHeadingProps) {
  const [first, second] = lines;
  return (
    <div className={className}>
      <Reveal effect="words">
        <Tag id={id} className="font-display text-title text-white">
          <WordRise text={first} />{' '}
          {second && (
            <span className="block text-brand-soft">
              <WordRise text={second} from={first.split(' ').length} />
            </span>
          )}
        </Tag>
      </Reveal>
      {lead && (
        <Reveal delay={160}>
          <p className={cx('mt-7 max-w-[56ch] text-lead text-text-soft')}>{lead}</p>
        </Reveal>
      )}
    </div>
  );
}
