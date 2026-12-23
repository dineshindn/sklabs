import type { ReactNode } from 'react';
import { useLocation } from 'react-router';
import { MotionProvider } from '@/components/animations/MotionProvider';
import { Navbar } from '@/components/navigation/Navbar';
import { GalaxyCanvas } from '@/galaxy/GalaxyCanvas';
import { cx } from '@/utils/helpers';
import { Footer } from './Footer';

/** Page frame: skip link, header, main landmark and footer, all in front of one galaxy. */
export function Layout({ children }: { children: ReactNode }) {
  const { pathname, key } = useLocation();
  return (
    <MotionProvider>
      <GalaxyCanvas />
      <a
        href="#main"
        className="fixed top-3 left-3 z-[60] -translate-y-20 rounded-full bg-white px-5 py-3 font-semibold text-ink-900 focus:translate-y-0"
      >
        Skip to content
      </a>
      <Navbar />
      {/* Keyed by path so each page fades in, except the first, which should paint at once. */}
      <main id="main" key={pathname} tabIndex={-1} className={cx('outline-none', key !== 'default' && 'page-enter')}>
        {children}
      </main>
      <Footer />
    </MotionProvider>
  );
}
