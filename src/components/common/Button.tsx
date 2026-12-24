import { ArrowRight, ArrowUpRight } from 'lucide-react';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Link } from 'react-router';
import { cx } from '@/utils/helpers';

type Variant = 'primary' | 'outline' | 'white';

const base =
  'group/btn relative inline-flex min-h-13 items-center justify-center gap-2.5 rounded-full px-7 py-3 text-base font-semibold leading-tight [text-shadow:none] ' +
  'transition-[background-color,border-color,color,transform,box-shadow] duration-300 ease-out-expo active:scale-[0.98] ' +
  'disabled:pointer-events-none disabled:opacity-60';

const variants: Record<Variant, string> = {
  primary: 'bg-brand text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.28),0_14px_40px_-14px_rgb(23_102_255/0.9)] hover:bg-brand-deep',
  outline: 'border border-white/28 bg-ink-950/40 text-white hover:border-white/70 hover:bg-white/10',
  white: 'bg-white text-ink-900 hover:bg-ice',
};

const icons = { forward: ArrowRight, out: ArrowUpRight };

interface CommonProps {
  children: ReactNode;
  variant?: Variant;
  icon?: keyof typeof icons;
  className?: string;
}

function Inner({ children, icon }: Pick<CommonProps, 'children' | 'icon'>) {
  const Icon = icon && icons[icon];
  return (
    <>
      {children}
      {Icon && (
        <Icon
          aria-hidden
          className={cx(
            'size-4.5 shrink-0 transition-transform duration-300 ease-out-expo group-hover/btn:translate-x-1',
            icon === 'out' && 'group-hover/btn:-translate-y-0.5',
          )}
        />
      )}
    </>
  );
}

export function ButtonLink({ to, children, variant = 'primary', icon, className }: CommonProps & { to: string }) {
  return (
    <Link to={to} className={cx(base, variants[variant], className)}>
      <Inner icon={icon}>{children}</Inner>
    </Link>
  );
}

export function Button({
  children,
  variant = 'primary',
  icon,
  className,
  type = 'button',
  ...rest
}: CommonProps & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type={type} className={cx(base, variants[variant], className)} {...rest}>
      <Inner icon={icon}>{children}</Inner>
    </button>
  );
}
