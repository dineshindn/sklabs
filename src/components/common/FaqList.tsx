import { Plus } from 'lucide-react';
import type { FaqItem } from '@/types/common';
import { TextLink } from './TextLink';

/** Native disclosure list: answers stay in the HTML for search engines and find-in-page. */
export function FaqList({ items, headingLevel: Heading = 'h3' }: { items: FaqItem[]; headingLevel?: 'h3' | 'h4' }) {
  return (
    <div className="border-t border-edge">
      {items.map((faq) => (
        <details key={faq.question} className="group border-b border-edge">
          <summary className="flex list-none items-start justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
            <Heading className="font-title text-lg text-text sm:text-xl">{faq.question}</Heading>
            <Plus
              aria-hidden
              className="mt-1 size-5 shrink-0 text-brand-soft transition-transform duration-300 ease-out-expo group-open:rotate-45"
            />
          </summary>
          <div className="max-w-[68ch] pb-7 text-text-soft">
            <p className="leading-relaxed">{faq.answer}</p>
            {faq.link && (
              <TextLink to={faq.link.to} className="mt-2 text-brand-soft">
                {faq.link.label}
              </TextLink>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
