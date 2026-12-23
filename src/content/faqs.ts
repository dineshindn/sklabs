import type { FaqItem } from '@/types/common';
import { getService, servicePath } from './services';

const engineering = getService('engineering');
const ai = getService('ai');
const security = getService('security');
const academy = getService('academy');

const pick = (faqs: FaqItem[], question: string): FaqItem => {
  const found = faqs.find((faq) => faq.question === question);
  if (!found) throw new Error(`Missing FAQ: ${question}`);
  return found;
};

export const companyFaqs: FaqItem[] = [
  {
    question: 'What does SK Labs do?',
    answer:
      'SK Labs (Skills & Knowledge Labs) is a business transformation partner. It connects four capabilities: software engineering, enterprise AI transformation, cyber security, and training through its Future Skills & Productivity Academy.',
    link: { label: 'About SK Labs', to: '/about' },
  },
  {
    question: 'Who does SK Labs work with?',
    answer:
      'Startups and product teams, enterprises and business leaders, and individuals or teams who want to learn. You can engage at any stage, from shaping an opportunity to building, securing and improving the result.',
  },
  {
    question: 'Do we need to know which service we need?',
    answer:
      'No. Start with the business outcome or the problem. The guided intake includes an option for defining the right approach, and the first conversation is there to work out what fits.',
    link: { label: 'Start the guided intake', to: '/#smart-intake' },
  },
];

/** Homepage selection: the broad questions, each pointing to its detail page. */
export const homeFaqs: FaqItem[] = [
  ...companyFaqs,
  { ...ai.definition, link: { label: ai.name, to: servicePath(ai) } },
];

/** Everything answered on the site, grouped for the Insights page. */
export const faqGroups = [
  { title: 'About SK Labs', items: companyFaqs },
  {
    title: 'Software and AI',
    items: [
      { ...engineering.definition, link: { label: engineering.name, to: servicePath(engineering) } },
      {
        ...pick(ai.faqs, 'How can businesses implement AI?'),
        link: { label: ai.name, to: servicePath(ai) },
      },
      pick(ai.faqs, 'How can AI automation improve business operations?'),
    ],
  },
  {
    title: 'Security and people',
    items: [
      {
        ...pick(security.faqs, 'Why is cyber security important for businesses?'),
        link: { label: security.name, to: servicePath(security) },
      },
      {
        ...pick(academy.faqs, 'How can organisations improve workforce productivity?'),
        link: { label: academy.name, to: servicePath(academy) },
      },
    ],
  },
];
