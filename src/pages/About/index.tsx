import { Reveal } from '@/components/animations/Reveal';
import { ScrollLitText } from '@/components/animations/ScrollLitText';
import { WordRise } from '@/components/animations/WordRise';
import { CtaBand } from '@/components/common/CtaBand';
import { PageHero } from '@/components/layout/PageHero';
import { about } from '@/content/homepage';
import { pageSeo } from '@/content/seoContent';
import { Formation, Planet } from '@/galaxy/anchors';
import { Beliefs } from '@/sections/about/AboutSection';
import { LabsLetters } from '@/sections/about/LabsLetters';
import { ProofSection } from '@/sections/about/ProofSection';
import { PropositionSection } from '@/sections/about/PropositionSection';
import { AudienceSection } from '@/sections/audience/AudienceSection';
import { PhilosophySection } from '@/sections/philosophy/PhilosophySection';
import { breadcrumbSchema } from '@/seo/schemas';
import { SEO } from '@/seo/SEO';

const crumbs = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
];

export default function About() {
  return (
    <>
      <SEO {...pageSeo.about} path="/about" schemas={[breadcrumbSchema(crumbs)]} />
      <PageHero
        crumbs={crumbs}
        title={about.title.join(' ')}
        lead={about.statement}
        visual={
          <>
            <Formation shape="star" colors="galaxy" scale={1} sun className="absolute inset-0" />
            <Planet world="engineering" className="float-slow absolute top-[6%] right-[8%] size-20 lg:size-32" />
            <Planet world="ai" className="float-slow absolute bottom-[8%] left-[6%] size-14 [--float-delay:-3s] lg:size-20" />
          </>
        }
      />

      <section aria-labelledby="purpose-title" className="section-pad overflow-x-clip">
        <div className="shell">
          <Reveal effect="words">
            <h2 id="purpose-title" className="font-display max-w-[17ch] text-hero text-white">
              <WordRise text={about.purpose.title} />
            </h2>
          </Reveal>
          <ScrollLitText
            text={about.purpose.text}
            className="font-title mt-12 max-w-[60rem] text-[clamp(1.4rem,1.1rem+1.4vw,2.3rem)] leading-[1.28] lg:mt-16 lg:ml-auto"
          />
          <Beliefs />
        </div>
      </section>

      <section aria-label="What LABS stands for" className="section-pad">
        <div className="shell">
          <LabsLetters />
        </div>
      </section>

      <PhilosophySection />

      <section aria-labelledby="method-title" className="section-pad overflow-x-clip">
        <div className="shell grid items-center gap-x-16 lg:grid-cols-[1fr_1.1fr]">
          <Formation shape="rocket" colors="ice" tilt={0.1} roll={-0.5} scale={0.95} className="h-[84vw] max-h-[28rem] lg:h-[44rem] lg:max-h-none" />
          <div className="relative">
            <Reveal effect="words">
              <h2 id="method-title" className="font-display text-title text-white">
                <WordRise text="How we approach a challenge" />
              </h2>
            </Reveal>
            <ol className="mt-10">
              {about.method.map((step, index) => (
                <Reveal as="li" key={step} delay={index * 90} className="grid grid-cols-[4rem_1fr] items-baseline border-t border-edge py-6">
                  <span className="font-display text-heading text-sun">{index + 1}</span>
                  <p className="font-title text-2xl text-white">{step}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <PropositionSection />
      <ProofSection />
      <AudienceSection />
      <CtaBand world="academy" />
    </>
  );
}
