import { ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router';
import { cx } from '@/utils/helpers';

export function TextLink({ to, children, className }: { to: string; children: string; className?: string }) {
  // The arrow travels with the last word, so it never wraps onto a line of its own.
  const lastSpace = children.lastIndexOf(' ') + 1;
  return (
    <Link
      to={to}
      className={cx(
        'group/link inline-block py-2.5 font-semibold underline decoration-current/30 decoration-1 underline-offset-[6px] transition-colors hover:decoration-current',
        className,
      )}
    >
      {children.slice(0, lastSpace)}
      <span className="whitespace-nowrap">
        {children.slice(lastSpace)}
        <ArrowUpRight
          aria-hidden
          className="ml-1.5 inline size-4 align-[-0.15em] transition-transform duration-300 ease-out-expo group-hover/link:translate-x-0.5 group-hover/link:-translate-y-0.5"
        />
      </span>
    </Link>
  );
}
