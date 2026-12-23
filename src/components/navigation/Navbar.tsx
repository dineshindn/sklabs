import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ButtonLink } from '@/components/common/Button';
import { Logo } from '@/components/common/Logo';
import { primaryNav } from '@/content/navigation';
import { SECTION_IDS } from '@/utils/constants';
import { cx } from '@/utils/helpers';
import { MobileNavigation } from './MobileNavigation';
import { ServicesMenu } from './ServicesMenu';

/** Transparent over the dark page hero, solid once the page scrolls. */
export function Navbar() {
  const sentinel = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    if (!sentinel.current) return;
    const observer = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, []);

  const linkClass = (active: boolean) =>
    cx(
      'relative inline-flex min-h-11 items-center rounded-full px-4 text-base font-medium transition-colors duration-300',
      active ? 'text-white' : 'text-text-soft hover:text-white',
    );

  return (
    <>
      <div ref={sentinel} aria-hidden className="absolute top-0 h-6 w-px" />
      <header
        className={cx(
          'fixed inset-x-0 top-0 z-50 border-b transition-[background-color,border-color] duration-500',
          scrolled ? 'border-edge bg-ink-950/94' : 'border-transparent',
        )}
      >
        <div className="shell flex h-20 items-center justify-between gap-6">
          <Link to="/" aria-label="SK Labs home" className="rounded-lg">
            <Logo />
          </Link>
          <nav aria-label="Main" className="hidden lg:block">
            <ul className="flex items-center gap-1">
              {primaryNav.map((item) =>
                item.hasServicesMenu ? (
                  <ServicesMenu key={item.to} linkClass={linkClass} />
                ) : (
                  <li key={item.to}>
                    <NavLink to={item.to} end={item.to === '/'} className={({ isActive }) => linkClass(isActive)}>
                      {item.label}
                    </NavLink>
                  </li>
                ),
              )}
            </ul>
          </nav>
          <div className="hidden lg:block">
            <ButtonLink to={pathname === '/' ? `/#${SECTION_IDS.contact}` : '/contact'} icon="forward" className="min-h-11 px-5 py-2.5">
              Let's Talk
            </ButtonLink>
          </div>
          <MobileNavigation />
        </div>
      </header>
    </>
  );
}
