import { Reveal } from '@/components/animations/Reveal';
import { SectionHeading } from '@/components/common/SectionHeading';
import { proposition } from '@/content/homepage';
import { Formation } from '@/galaxy/anchors';

/** Why solutions are tailored rather than sold off the shelf. */
export function PropositionSection() {
  return (
    <section aria-labelledby="proposition-title" className="section-pad overflow-x-clip">
      <div className="shell grid items-center gap-x-16 lg:grid-cols-[1.15fr_1fr]">
        <Formation shape="cubes" colors="galaxy" tilt={0.45} scale={0.74} className="h-[78vw] max-h-[26rem] lg:order-2 lg:h-[40rem] lg:max-h-none" />
        <div className="relative">
          <SectionHeading id="proposition-title" lines={proposition.title} />
          <Reveal delay={120}>
            <p className="font-title mt-8 max-w-[40ch] text-2xl text-white">{proposition.lead}</p>
            <p className="mt-5 max-w-[56ch] text-lead text-text-soft">{proposition.text}</p>
            <ul className="mt-8">
              {proposition.points.map((point) => (
                <li key={point} className="font-title border-t border-edge py-4 text-xl text-white">
                  {point}
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
