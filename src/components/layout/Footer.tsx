import { Pause, Play } from 'lucide-react';
import { Link } from 'react-router';
import { Logo } from '@/components/common/Logo';
import { industries } from '@/content/industries';
import { legalNav } from '@/content/navigation';
import { servicePath, services } from '@/content/services';
import { business, siteConfig } from '@/content/siteConfig';
import { toggleMotion, useMotionPaused } from '@/hooks/useReducedMotion';
import type { NavItem } from '@/types/common';

const columns: { title: string; links: NavItem[] }[] = [
  { title: 'Services', links: services.map((service) => ({ label: service.name, to: servicePath(service) })) },
  {
    title: 'Industries',
    links: industries.map((industry) => ({ label: industry.name, to: `/industries#${industry.id}` })),
  },
  {
    title: 'Company',
    links: [
      { label: 'About SK Labs', to: '/about' },
      { label: 'Insights', to: '/insights' },
      { label: 'Contact', to: '/contact' },
    ],
  },
];

/** The galaxy never stops by itself, so visitors need a way to stop it. */
function MotionToggle() {
  const paused = useMotionPaused();
  const Icon = paused ? Play : Pause;
  return (
    <button type="button" onClick={toggleMotion} className="inline-flex min-h-9 items-center gap-2 hover:text-ice">
      <Icon aria-hidden className="size-4" />
      {paused ? 'Play motion' : 'Pause motion'}
    </button>
  );
}

export function Footer() {
  const { email, phone, address, social } = business;
  return (
    <footer className="relative border-t border-edge bg-ink-950">
      <div className="shell pt-20 pb-8">
        <div className="grid gap-14 lg:grid-cols-[1.25fr_2fr]">
          <div>
            <Logo />
            <p className="font-display mt-8 max-w-[14ch] text-heading text-white">{siteConfig.tagline}</p>
            <p className="mt-4 max-w-[38ch] text-text-soft">{siteConfig.footerDescription}</p>
            {(email || phone || address) && (
              <address className="mt-6 grid gap-1 text-text-soft not-italic">
                {email && <a href={`mailto:${email}`}>{email}</a>}
                {phone && <a href={`tel:${phone.replace(/\s/g, '')}`}>{phone}</a>}
                {address && <span>{[address.street, address.city, address.region, address.postalCode].join(', ')}</span>}
              </address>
            )}
            {social.length > 0 && (
              <ul className="mt-6 flex flex-wrap gap-x-5">
                {social.map((profile) => (
                  <li key={profile.url}>
                    <a href={profile.url} rel="noopener" className="inline-flex min-h-11 items-center hover:text-ice">
                      {profile.label}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="grid gap-10 xs:grid-cols-2 md:grid-cols-3">
            {columns.map((column) => (
              <nav key={column.title} aria-label={column.title}>
                <h2 className="font-semibold text-white">{column.title}</h2>
                <ul className="mt-3">
                  {column.links.map((link) => (
                    <li key={link.to}>
                      <Link
                        to={link.to}
                        className="inline-flex min-h-9 items-center text-base leading-snug text-text-soft transition-colors hover:text-ice"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}
          </div>
        </div>
        <div className="mt-16 flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-t border-white/12 pt-6 text-sm text-text-soft">
          <p>© {__BUILD_YEAR__} SK Labs. All rights reserved.</p>
          <ul className="flex flex-wrap gap-x-6">
            {legalNav.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="inline-flex min-h-9 items-center hover:text-ice">
                  {item.label}
                </Link>
              </li>
            ))}
            <li className="motion-reduce:hidden">
              <MotionToggle />
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
