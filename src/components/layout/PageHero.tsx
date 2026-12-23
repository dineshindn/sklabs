import type { ReactNode } from 'react';
import { WordRise } from '@/components/animations/WordRise';
import { Breadcrumbs } from '@/components/navigation/Breadcrumbs';
import type { Crumb } from '@/types/seo';
import { cx } from '@/utils/helpers';

interface PageHeroProps {
  crumbs: Crumb[];
  title: string;
  lead?: ReactNode;
  /** 3D object beside the title: usually a <Formation> or <Planet>. */
  visual?: ReactNode;
  children?: ReactNode;
}

/** Opening banner shared by the inner pages; the transparent header sits on top of it. */
export function PageHero({ crumbs, title, lead, visual, children }: PageHeroProps) {
  return (
    <section className="relative flex flex-col overflow-x-clip pt-28 pb-14 lg:min-h-[min(94svh,60rem)] lg:pt-32 lg:pb-20">
      <div className="shell">
        <Breadcrumbs crumbs={crumbs} />
      </div>
      <div className="shell relative my-auto grid items-center gap-6 pt-8 lg:grid-cols-[1.12fr_1fr] lg:pt-4">
        <div className="relative z-10">
          <h1 className={cx('words-now font-display text-white', title.length > 42 ? 'text-title' : 'text-hero')}>
            <WordRise text={title} />
          </h1>
          {lead && <p className="mt-7 max-w-[43ch] text-lead text-text-soft">{lead}</p>}
          {children}
        </div>
        {visual && <div className="relative h-[82vw] max-h-[27rem] lg:h-[min(72svh,44rem)] lg:max-h-none">{visual}</div>}
      </div>
    </section>
  );
}
