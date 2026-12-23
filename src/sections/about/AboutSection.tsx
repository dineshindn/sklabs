import { Reveal } from '@/components/animations/Reveal';
import { ScrollLitText } from '@/components/animations/ScrollLitText';
import { TiltCard } from '@/components/animations/TiltCard';
import { SectionHeading } from '@/components/common/SectionHeading';
import { TextLink } from '@/components/common/TextLink';
import { about } from '@/content/homepage';
import { Formation } from '@/galaxy/anchors';

/** Brand story on the homepage; the About page carries the full version. */
export function AboutSection() {
  return (
    <section aria-labelledby="about-title" className="section-pad overflow-x-clip">
      <div className="shell">
        <div className="grid items-center gap-x-12 lg:grid-cols-[1.2fr_1fr]">
          <Formation shape="star" colors="ice" scale={0.95} className="h-[78vw] max-h-[26rem] lg:order-2 lg:h-[36rem] lg:max-h-none" />
          <div className="relative">
            <SectionHeading id="about-title" lines={about.title} />
            <ScrollLitText text={about.statement} className="font-title mt-10 text-[clamp(1.4rem,1.1rem+1.2vw,2.1rem)] leading-[1.3]" />
            <TextLink to="/about" className="mt-6 text-brand-soft">
              More about SK Labs
            </TextLink>
          </div>
        </div>
        <Beliefs />
      </div>
    </section>
  );
}

/** What SK Labs believes, on two panels. */
export function Beliefs() {
  return (
    <div className="mt-14 grid gap-5 lg:mt-20 lg:grid-cols-2">
      {about.beliefs.map((belief, index) => (
        <Reveal key={belief.title} effect="depth" delay={index * 100}>
          <TiltCard>
            <div className="panel h-full p-8 sm:p-11">
              <h3 className="font-display text-heading text-white">{belief.title}</h3>
              <p className="mt-4 max-w-[52ch] text-lead text-text-soft">{belief.text}</p>
            </div>
          </TiltCard>
        </Reveal>
      ))}
    </div>
  );
}
