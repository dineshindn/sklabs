import { clientStories, testimonials } from '@/content/proof';

/** Approved client stories and quotes. Renders nothing until content/proof.ts has entries. */
export function ProofSection() {
  if (!clientStories.length && !testimonials.length) return null;
  return (
    <section aria-labelledby="proof-title" className="section-pad">
      <div className="shell">
        <h2 id="proof-title" className="font-display text-title text-text">
          Client work
        </h2>
        <div className="mt-12 grid gap-14">
          {clientStories.map((story) => (
            <article key={story.client} className="grid gap-6 border-t border-edge pt-8 lg:grid-cols-[1fr_2fr]">
              <header>
                <h3 className="font-title text-xl text-text">{story.client}</h3>
                <p className="mt-1 text-text-soft">{story.industry}</p>
              </header>
              <dl className="grid gap-5">
                {(['challenge', 'approach', 'outcome'] as const).map((key) => (
                  <div key={key}>
                    <dt className="font-semibold text-text capitalize">{key}</dt>
                    <dd className="mt-1 text-text-soft">{story[key]}</dd>
                  </div>
                ))}
              </dl>
            </article>
          ))}
          {testimonials.map((item) => (
            <figure key={item.name} className="border-t border-edge pt-8">
              <blockquote className="font-title max-w-[40ch] text-heading text-text">{item.quote}</blockquote>
              <figcaption className="mt-4 text-text-soft">
                {item.name}, {item.role}, {item.company}
              </figcaption>
            </figure>
          ))}
        </div>
      </div>
    </section>
  );
}
