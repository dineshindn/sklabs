import { Menu, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, NavLink, useLocation } from 'react-router';
import { ButtonLink } from '@/components/common/Button';
import { Logo } from '@/components/common/Logo';
import { primaryNav } from '@/content/navigation';
import { servicePath, services } from '@/content/services';
import { cx } from '@/utils/helpers';

/** Drawer built on <dialog>, which supplies the focus trap, Escape and inert background. */
export function MobileNavigation() {
  const dialog = useRef<HTMLDialogElement>(null);
  const location = useLocation();
  const close = () => dialog.current?.close();

  useEffect(() => dialog.current?.close(), [location]);
  // The drawer is hidden from lg up, so do not leave the page inert behind it.
  useEffect(() => {
    const desktop = window.matchMedia('(width >= 64rem)');
    desktop.addEventListener('change', close);
    return () => desktop.removeEventListener('change', close);
  }, []);

  return (
    <div className="lg:hidden">
      <button
        type="button"
        aria-label="Open menu"
        aria-haspopup="dialog"
        onClick={() => dialog.current?.showModal()}
        className="grid size-11 place-items-center rounded-full border border-current/20"
      >
        <Menu aria-hidden className="size-5" />
      </button>
      <dialog
        ref={dialog}
        aria-label="Menu"
        className="drawer m-0 ml-auto h-dvh max-h-none w-full max-w-md bg-ink-900 p-0"
      >
        <div className="flex min-h-full flex-col px-5 pt-4 pb-8 sm:px-8">
          <div className="flex items-center justify-between">
            <Logo />
            <button
              type="button"
              aria-label="Close menu"
              onClick={close}
              className="grid size-11 place-items-center rounded-full border border-white/20"
            >
              <X aria-hidden className="size-5" />
            </button>
          </div>
          <nav aria-label="Mobile" className="mt-8 grow">
            <ul>
              {primaryNav.map((item) => (
                <li key={item.to} className="border-b border-white/12">
                  <NavLink
                    to={item.to}
                    end={item.to === '/' || item.hasServicesMenu}
                    onClick={close}
                    className={({ isActive }) => cx('font-title block py-4 text-2xl', isActive ? 'text-ice' : 'text-white')}
                  >
                    {item.label}
                  </NavLink>
                  {item.hasServicesMenu && (
                    <ul className="pb-4">
                      {services.map((service) => (
                        <li key={service.id}>
                          <Link
                            to={servicePath(service)}
                            onClick={close}
                            className="flex min-h-11 items-center text-text-soft"
                          >
                            {service.name}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </nav>
          <ButtonLink to="/contact" icon="forward" className="mt-8 w-full">
            Let's Talk
          </ButtonLink>
        </div>
      </dialog>
    </div>
  );
}
