import type { SeoMeta } from '@/types/common';

/** Metadata for routes whose content does not carry its own `seo` block. */
export const pageSeo = {
  home: {
    title: 'SK Labs | AI-First Engineering & Business Transformation',
    description:
      'SK Labs connects AI-first software engineering, enterprise AI transformation, cyber security and future-ready skills to help organisations move forward.',
  },
  services: {
    title: 'Services: Engineering, AI, Security & Skills | SK Labs',
    description:
      'Four connected services from SK Labs: software engineering, enterprise AI transformation, cyber security, and the Future Skills & Productivity Academy.',
  },
  industries: {
    title: 'Industries We Serve | SK Labs',
    description:
      'Technology and transformation shaped around manufacturing, healthcare, retail, banking, professional services, education, logistics and technology.',
  },
  about: {
    title: 'About SK Labs: Skills, Knowledge and Labs',
    description:
      'SK Labs stands for Skills and Knowledge Labs. Read how we connect people, expertise and technology to make business transformation practical.',
  },
  contact: {
    title: 'Contact SK Labs | Discuss Your Business Goals',
    description:
      'Tell SK Labs what you want to build, transform, secure or learn: project discovery, AI readiness, security assessment and corporate training enquiries.',
  },
  insights: {
    title: 'Insights: Clear Answers on AI, Software & Security | SK Labs',
    description:
      'Straightforward answers about implementing AI, software engineering, cyber security and workforce productivity from the SK Labs team.',
  },
  privacy: { title: 'Privacy Policy | SK Labs', description: 'How the SK Labs website handles information you enter.' },
  terms: { title: 'Terms and Conditions | SK Labs', description: 'Terms for using the SK Labs website.' },
  notFound: { title: 'Page not found | SK Labs', description: 'The page you were looking for does not exist.' },
} satisfies Record<string, SeoMeta>;
