import { Reveal } from '@/components/animations/Reveal';
import { ButtonLink } from '@/components/common/Button';
import { TextLink } from '@/components/common/TextLink';
import { servicePath } from '@/content/services';
import type { Service } from '@/types/service';

/** Business outcomes, the enquiry CTA and the link to the full service page. */
export function ServiceOutcomes({ service }: { service: Service }) {
  return (
    <Reveal className="mt-14 border-t border-edge pt-10">
      <h3 className="font-semibold text-text-soft">Business outcomes</h3>
      <div className="mt-4 flex flex-col gap-8 xl:flex-row xl:items-end xl:justify-between">
        <ul className="font-title grid gap-x-12 gap-y-1.5 text-xl text-white sm:grid-cols-2 sm:text-2xl">
          {service.outcomes.map((outcome) => (
            <li key={outcome}>{outcome}</li>
          ))}
        </ul>
        <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
          <ButtonLink to={`/contact?service=${service.slug}`} icon="forward">
            {service.cta}
          </ButtonLink>
          <TextLink to={servicePath(service)} className="text-white">
            {`Explore ${service.name}`}
          </TextLink>
        </div>
      </div>
    </Reveal>
  );
}
