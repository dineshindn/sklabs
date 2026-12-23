import { ChevronRight } from 'lucide-react';
import { Link } from 'react-router';
import type { Crumb } from '@/types/seo';

/** Visible trail for inner pages. Pass the same crumbs to breadcrumbSchema. */
export function Breadcrumbs({ crumbs }: { crumbs: Crumb[] }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-2 text-sm text-text-soft">
        {crumbs.map((crumb, index) => {
          const last = index === crumbs.length - 1;
          return (
            <li key={crumb.to} className="flex items-center gap-2">
              {last ? (
                <span aria-current="page" className="text-white">
                  {crumb.label}
                </span>
              ) : (
                <>
                  <Link to={crumb.to} className="inline-flex min-h-9 items-center hover:text-white">
                    {crumb.label}
                  </Link>
                  <ChevronRight aria-hidden className="size-3.5" />
                </>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
