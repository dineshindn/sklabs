import { ButtonLink } from '@/components/common/Button';
import { TextLink } from '@/components/common/TextLink';
import { pageSeo } from '@/content/seoContent';
import { servicePath, services } from '@/content/services';
import { RingedPlanet } from '@/galaxy/anchors';
import { SEO } from '@/seo/SEO';

export default function NotFound() {
  return (
    <>
      <SEO {...pageSeo.notFound} path="/404" noindex />
      <section className="relative flex min-h-svh items-center overflow-clip py-32">
        <RingedPlanet world="ai" colors="ai" className="absolute! top-[62%] right-[-30%] w-[110vw] max-w-[58rem] -translate-y-1/2 lg:top-1/2 lg:right-[-8%]" />
        <div className="shell relative">
          <p className="font-semibold text-ice">Error 404</p>
          <h1 className="font-display mt-4 max-w-[14ch] text-hero text-white">This page isn't here.</h1>
          <p className="mt-6 max-w-[48ch] text-lead text-text-soft">
            The address may be mistyped, or the page may have moved. Try one of these instead.
          </p>
          <ul className="mt-6 grid text-white">
            {services.map((service) => (
              <li key={service.id}>
                <TextLink to={servicePath(service)}>{service.name}</TextLink>
              </li>
            ))}
          </ul>
          <ButtonLink to="/" icon="forward" className="mt-8">
            Go to the homepage
          </ButtonLink>
        </div>
      </section>
    </>
  );
}
