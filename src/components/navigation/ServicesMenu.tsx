import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import { ChevronDown } from 'lucide-react';
import { type FocusEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { PillarGlyph } from '@/components/illustrations/PillarGlyph';
import { servicePath, services } from '@/content/services';
import { pillarAccent } from '@/utils/constants';
import { cx } from '@/utils/helpers';

/** Services link plus a disclosure panel, opened by hover, click or keyboard. */
export function ServicesMenu({ linkClass }: { linkClass: (active: boolean) => string }) {
  const [open, setOpen] = useState(false);
  const toggle = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef(0);
  const { pathname } = useLocation();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const show = () => {
    window.clearTimeout(closeTimer.current);
    setOpen(true);
  };
  // The delay forgives a diagonal move from the link to the panel.
  const hideSoon = () => {
    closeTimer.current = window.setTimeout(() => setOpen(false), 160);
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && open) {
      setOpen(false);
      toggle.current?.focus();
    }
  };
  const onBlur = (event: FocusEvent<HTMLLIElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  };

  return (
    // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- hover and Escape only add to the button inside
    <li className="relative flex items-center" onMouseEnter={show} onMouseLeave={hideSoon} onKeyDown={onKeyDown} onBlur={onBlur}>
      <NavLink to="/services" className={({ isActive }) => cx(linkClass(isActive), 'pr-1')}>
        Services
      </NavLink>
      <button
        ref={toggle}
        type="button"
        aria-expanded={open}
        aria-controls="services-menu"
        aria-label="Show services"
        onClick={() => setOpen((value) => !value)}
        className="grid size-8 place-items-center rounded-full"
      >
        <ChevronDown aria-hidden className={cx('size-4 transition-transform duration-300', open && 'rotate-180')} />
      </button>
      <AnimatePresence>
        {open && (
          <m.div
            id="services-menu"
            className="absolute top-full left-1/2 w-[45rem] -translate-x-1/2 pt-4"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6, transition: { duration: 0.15 } }}
            transition={{ duration: 0.3 }}
          >
            <ul className="grid grid-cols-2 gap-1 rounded-panel border border-edge bg-ink-900 p-3 shadow-[0_30px_80px_-20px_rgb(0_0_0/0.8)]">
              {services.map((service) => (
                <li key={service.id}>
                  <Link
                    to={servicePath(service)}
                    className="flex h-full items-start gap-4 rounded-2xl p-4 transition-colors hover:bg-white/8"
                  >
                    <PillarGlyph
                      id={service.id}
                      background="var(--color-ink-900)"
                      className={cx('size-12 shrink-0', pillarAccent[service.id].text)}
                    />
                    <span>
                      <span className="block font-semibold leading-snug">{service.name}</span>
                      <span className="mt-1 block text-sm leading-snug text-text-soft">{service.positioning}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </m.div>
        )}
      </AnimatePresence>
    </li>
  );
}
