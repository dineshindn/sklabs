import { FaqList } from '@/components/common/FaqList';
import { TextLink } from '@/components/common/TextLink';
import type { FaqItem } from '@/types/common';

interface FaqSectionProps {
  title: string;
  items: FaqItem[];
  /** Link to the full list of answers. */
  showAll?: boolean;
}

export function FaqSection({ title, items, showAll }: FaqSectionProps) {
  return (
    <section aria-labelledby="faq-title" className="section-pad">
      <div className="shell grid gap-10 lg:grid-cols-[1fr_1.7fr] lg:gap-20">
        <div>
          <h2 id="faq-title" className="font-display text-title text-text">
            {title}
          </h2>
          {showAll && (
            <TextLink to="/insights" className="mt-5 text-brand-soft">
              More answers
            </TextLink>
          )}
        </div>
        <FaqList items={items} />
      </div>
    </section>
  );
}
