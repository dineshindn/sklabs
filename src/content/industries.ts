import type { Industry } from '@/types/industry';

export const industries: Industry[] = [
  {
    id: 'manufacturing',
    name: 'Manufacturing & Engineering',
    heading: 'See the whole shop floor',
    description:
      'Connected operations, production visibility, quality workflows, predictive insights and secure industrial systems.',
    focus: ['Production visibility', 'Quality workflows', 'Predictive insights', 'Secure industrial systems'],
  },
  {
    id: 'healthcare',
    name: 'Healthcare & Life Sciences',
    heading: 'Better journeys, protected data',
    description:
      'Patient and service journeys, workflow efficiency, data-aware operations, and modernisation led by privacy and security.',
    focus: ['Patient and service journeys', 'Workflow efficiency', 'Data-aware operations', 'Privacy and security'],
  },
  {
    id: 'retail',
    name: 'Retail & Consumer',
    heading: 'Know the customer and the shelf',
    description:
      'Customer engagement, sales intelligence, inventory visibility, personalised experiences and connected commerce.',
    focus: ['Customer engagement', 'Sales intelligence', 'Inventory visibility', 'Connected commerce'],
  },
  {
    id: 'banking',
    name: 'Banking & Financial Services',
    heading: 'Move faster, stay in control',
    description:
      'Secure digital journeys, intelligent operations, risk-aware automation, and identity and compliance capabilities.',
    focus: ['Secure digital journeys', 'Intelligent operations', 'Risk-aware automation', 'Identity and compliance'],
  },
  {
    id: 'professional',
    name: 'Professional & Business Services',
    heading: 'Scale expertise, not admin',
    description:
      'Lead-to-cash workflows, client delivery, knowledge systems, service automation and scalable operating models.',
    focus: ['Lead-to-cash workflows', 'Client delivery', 'Knowledge systems', 'Service automation'],
  },
  {
    id: 'education',
    name: 'Education & Workforce',
    heading: 'Turn learning into capability',
    description:
      'Digital learning, talent intelligence, skills development, institutional workflows and workforce productivity.',
    focus: ['Digital learning', 'Talent intelligence', 'Institutional workflows', 'Workforce productivity'],
  },
  {
    id: 'logistics',
    name: 'Logistics & Supply Chain',
    heading: 'Catch exceptions before they spread',
    description:
      'Process visibility, planning support, partner integration, exception handling and operational analytics.',
    focus: ['Process visibility', 'Planning support', 'Partner integration', 'Exception handling'],
  },
  {
    id: 'technology',
    name: 'Technology & Startups',
    heading: 'Shorten the path from idea to scale',
    description:
      'Product engineering, AI-enabled platforms, cloud foundations, security and faster paths from idea to scale.',
    focus: ['Product engineering', 'AI-enabled platforms', 'Cloud foundations', 'Security'],
  },
];

export const industriesIntro = {
  title: ['Transformation that understands', 'how your industry works.'],
  lead: 'Every industry has different customers, operating realities, regulations and growth pressures. We shape the technology and transformation around your business, not the other way around.',
  note: {
    strong: 'Not limited to a list.',
    text: 'If your business has a complex process, a growth ambition or a technology challenge, we start by understanding it.',
  },
};
