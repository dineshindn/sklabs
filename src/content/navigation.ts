import type { NavItem } from '@/types/common';

export const primaryNav: (NavItem & { hasServicesMenu?: boolean })[] = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services', hasServicesMenu: true },
  { label: 'Industries', to: '/industries' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export const legalNav: NavItem[] = [
  { label: 'Privacy Policy', to: '/privacy-policy' },
  { label: 'Terms and Conditions', to: '/terms' },
];
