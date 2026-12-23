export interface FaqItem {
  question: string;
  answer: string;
  /** Optional route that covers the topic in depth. */
  link?: { label: string; to: string };
}

export interface NavItem {
  label: string;
  to: string;
}

export interface SeoMeta {
  title: string;
  description: string;
}

export interface Step {
  title: string;
  heading: string;
  description: string;
}
