import type { ReactNode } from 'react';
import { useParams } from 'react-router';
import { ServiceDetailLayout } from '@/components/layout/ServiceDetailLayout';
import { getServiceBySlug, servicePath } from '@/content/services';
import { AgentMap } from '@/sections/services/AgentMap';
import { DefenceRings } from '@/sections/services/DefenceRings';
import { DeliveryWorkspace } from '@/sections/services/DeliveryWorkspace';
import { LearningSteps } from '@/sections/services/LearningSteps';
import { breadcrumbSchema, faqSchema, serviceSchema } from '@/seo/schemas';
import { SEO } from '@/seo/SEO';
import type { PillarId, Service } from '@/types/service';
import NotFound from '../NotFound';

const signatures: Record<PillarId, (service: Service) => { node: ReactNode; coversCapabilities?: boolean }> = {
  engineering: (service) => ({ node: <DeliveryWorkspace items={service.groups[0].items} />, coversCapabilities: true }),
  ai: () => ({ node: <AgentMap /> }),
  security: () => ({ node: <DefenceRings /> }),
  academy: (service) => ({ node: <LearningSteps groups={service.groups} />, coversCapabilities: true }),
};

export default function ServiceDetail() {
  const { slug } = useParams();
  const service = getServiceBySlug(slug);
  if (!service) return <NotFound />;

  const path = servicePath(service);
  const crumbs = [
    { label: 'Home', to: '/' },
    { label: 'Services', to: '/services' },
    { label: service.name, to: path },
  ];
  const signature = signatures[service.id](service);

  return (
    <>
      <SEO {...service.seo} path={path} schemas={[serviceSchema(service), breadcrumbSchema(crumbs), faqSchema(service.faqs)]} />
      {/* Keyed so interactive state resets when moving between services. */}
      <ServiceDetailLayout
        key={service.id}
        service={service}
        crumbs={crumbs}
        signature={signature.node}
        showCapabilities={!signature.coversCapabilities}
      />
    </>
  );
}
