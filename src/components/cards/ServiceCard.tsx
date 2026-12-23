import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import { TiltCard } from '@/components/animations/TiltCard';
import { Unbroken } from '@/components/common/Unbroken';
import { servicePath } from '@/content/services';
import { Planet } from '@/galaxy/anchors';
import type { Service } from '@/types/service';

/** Compact link to a service, used for cross-links between services. */
export function ServiceCard({ service }: { service: Service }) {
  return (
    <TiltCard>
      <Link to={servicePath(service)} className="glass group flex h-full flex-col p-7">
        <Planet world={service.id} className="size-32 transition-transform duration-700 ease-out-expo group-hover:scale-112" />
        <h3 className="font-title mt-8 flex items-start justify-between gap-3 text-2xl text-white">
          {service.name}
          <ArrowUpRight
            aria-hidden
            className="mt-1.5 size-5 shrink-0 text-brand-soft transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          />
        </h3>
        <p className="mt-2 text-text-soft">
          <Unbroken text={service.positioning} />
        </p>
      </Link>
    </TiltCard>
  );
}
