import { Reveal } from '@/components/animations/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { ContactForm } from '@/components/forms/ContactForm';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import { contact } from '@/content/homepage';
import { Formation } from '@/galaxy/anchors';
import type { Crumb } from '@/types/seo';
import { SECTION_IDS } from '@/utils/constants';
import { cx } from '@/utils/helpers';

/** With `crumbs` it opens the contact page: it takes the h1 and leaves room for the header. */
export function ContactSection({ crumbs }: { crumbs?: Crumb[] }) {
  const asPage = crumbs !== undefined;
  return (
    <section
      id={SECTION_IDS.contact}
      aria-labelledby="contact-title"
      className={cx('overflow-x-clip', asPage ? 'pt-28 pb-20 lg:pt-36 lg:pb-28' : 'section-pad')}
    >
      {crumbs && (
        <div className="shell mb-8 lg:mb-12">
          <Breadcrumbs crumbs={crumbs} />
        </div>
      )}
      <div className="shell grid gap-14 lg:grid-cols-[1fr_1.15fr] lg:gap-20">
        <div>
          <SectionHeading id="contact-title" as={asPage ? 'h1' : 'h2'} lines={contact.title} lead={contact.lead} />
          <Reveal delay={120}>
            <ul className="mt-10 divide-y divide-edge border-y border-edge">
              {contact.topics.map((topic) => (
                <li key={topic} className="py-4 font-title text-xl">
                  {topic}
                </li>
              ))}
            </ul>
          </Reveal>
          <Formation shape="wave" colors="ice" tilt={0.3} turn="sway" scale={1.15} className="mt-6 hidden h-80 lg:block" />
        </div>
        <Reveal delay={80}>
          <ContactForm />
        </Reveal>
      </div>
    </section>
  );
}
