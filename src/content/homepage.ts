import type { Step } from '@/types/common';

export const hero = {
  eyebrow: 'Skills & Knowledge Labs · AI-first by design',
  title: ["Build what's next.", 'Transform what matters.'],
  lead: 'We connect AI-first engineering, enterprise transformation, cyber security and future-ready skills to help organisations move forward with confidence.',
  primaryCta: 'Explore Our Capabilities',
  secondaryCta: 'Discuss Your Business Goals',
  trust: ['AI-First Engineering', 'Secure by Design', 'People-Powered Progress'],
};

export const ecosystem = {
  title: ['Intelligence in motion.', 'Transformation by design.'],
  lead: 'SK Labs brings engineering, enterprise AI, cyber security and future-ready skills into one connected ecosystem.',
  hub: 'Four pillars. One connected outcome.',
};

/** Where teams use AI, and the systems and capabilities each one draws on. */
export const aiFlows = [
  { id: 'sales', team: 'Sales and marketing', task: 'Customer engagement', sources: ['crm', 'docs'], agents: ['assistant', 'workflow'] },
  { id: 'hr', team: 'HR and recruitment', task: 'Employee services', sources: ['hr', 'docs'], agents: ['assistant', 'search'] },
  { id: 'finance', team: 'Finance and procurement', task: 'Document operations', sources: ['erp', 'docs'], agents: ['workflow', 'agents'] },
  { id: 'it', team: 'IT service management', task: 'Knowledge support', sources: ['desk', 'docs'], agents: ['search', 'agents'] },
  { id: 'ops', team: 'Operations and reporting', task: 'Management insights', sources: ['erp', 'crm'], agents: ['agents', 'workflow'] },
];

/** The five security layers drawn as rings, outermost first. */
export const securityLayers = [
  { id: 'govern', name: 'Governance', covers: 'Strategy, risk, compliance and audit readiness' },
  { id: 'detect', name: 'Detection', covers: 'SIEM, SOC integration, threat detection and vulnerability management' },
  { id: 'cloud', name: 'Cloud', covers: 'AWS, Azure and hybrid environments, with posture reviews' },
  { id: 'app', name: 'Applications', covers: 'Application security, DevSecOps and secure SDLC' },
  { id: 'identity', name: 'Identity', covers: 'IAM, IGA, SSO, MFA and privileged access, verified on every request' },
];

export const intake = {
  title: ['Start with a challenge.', 'Let intelligence find the path.'],
  lead: 'Tell us what is happening in your business. Our guided intake helps shape the right conversation.',
  priorities: [
    { value: 'Build or improve software', hint: 'New products, applications or modernisation', service: 'engineering' },
    { value: 'Adopt AI across the business', hint: 'AI assistants, agents and automation', service: 'ai' },
    { value: 'Strengthen cyber security', hint: 'Assess, protect, monitor or support', service: 'security' },
    { value: 'Build skills and team productivity', hint: 'Technical learning, leadership and teams', service: 'academy' },
    { value: 'Help me define the right approach', hint: 'Explore a business or technology challenge', service: null },
  ],
  outcomes: [
    'Improve productivity',
    'Launch or improve a digital product',
    'Reduce risk and improve security',
    'Improve customer or employee experience',
    'Build capability and skills',
    'Reduce cost and simplify operations',
  ],
  timeframes: ['Immediately', 'Within 30 days', 'In 1–3 months', 'In 3–6 months', 'Exploring / not decided'],
} as const;

export const journey = {
  title: ['From ambition to impact.', 'One lifecycle. Connected expertise.'],
  lead: 'Engage SK Labs at any stage, from shaping the opportunity to building, securing, enabling and continuously improving the outcome.',
  stages: [
    { title: 'Discover', heading: 'Understand the opportunity', description: 'Business goals, current state and challenges.' },
    { title: 'Design', heading: 'Shape the right approach', description: 'Roadmap, architecture, tools and skills.' },
    { title: 'Build', heading: 'Engineer and transform', description: 'Develop, integrate, automate and modernise.' },
    { title: 'Protect', heading: 'Secure with confidence', description: 'Embed controls, resilience and responsible AI.' },
    { title: 'Evolve', heading: 'Enable continuous growth', description: 'Support, measure, train and improve.' },
  ] satisfies Step[],
};

export const about = {
  title: ['Skills. Knowledge.', 'Innovation in action.'],
  statement:
    'SK Labs stands for Skills and Knowledge Labs: a business transformation partner where people, expertise and technology come together to solve meaningful business challenges.',
  beliefs: [
    {
      title: 'Technology alone does not transform a business.',
      text: 'It happens when the right skills are applied to the right knowledge, when ideas are tested in a practical environment, and when innovation becomes a solution that creates measurable value.',
    },
    {
      title: '“Labs” is how we work.',
      text: 'A space to explore possibilities, experiment with emerging technologies, engineer solutions, build capability and continuously improve the way businesses work.',
    },
  ],
  purpose: {
    title: 'Make business transformation practical, intelligent and human-centred.',
    text: 'From building and modernising software to enabling enterprise AI, strengthening cyber security and developing future-ready teams, we connect the capabilities businesses need to transform with confidence.',
  },
  method: [
    'Understand the challenge',
    'Apply the right knowledge',
    'Build skills and solutions',
    'Measure impact and evolve',
  ],
  labs: {
    title: 'Leading AI Business Solutions',
    letters: [
      { letter: 'L', word: 'Leading', text: 'Driving innovation and setting new benchmarks.' },
      { letter: 'A', word: 'AI', text: 'Harnessing the power of artificial intelligence across business.' },
      { letter: 'B', word: 'Business', text: 'Elevating business capabilities, productivity and growth.' },
      { letter: 'S', word: 'Solutions', text: 'Delivering intelligent, secure and scalable technology solutions.' },
    ],
  },
};

export const businessStory = {
  title: ["Don't just run a business.", 'Build one that can grow beyond you.'],
  lead: 'Your business may already have the potential to grow far beyond where it is today. The real question is whether the way it operates now can support the business you want to become.',
  before: {
    label: 'Struggling to scale',
    title: 'Growth adds more pressure.',
    text: 'Every new customer creates more manual work. Every new branch needs more coordination. Reports arrive late, knowledge sits in silos and the owner remains the decision point for everything.',
  },
  after: {
    label: 'Built to grow',
    title: 'Growth creates new possibilities.',
    text: 'Customer enquiries flow into connected systems. Follow-ups are consistent. Teams work with shared information, and leaders can see performance, identify patterns and act sooner.',
  },
  shifts: [
    { from: 'People-dependent processes', to: 'Connected workflows' },
    { from: 'Disconnected tools', to: 'AI-supported teams' },
    { from: 'Delayed reporting', to: 'Timely business insights' },
    { from: 'Manual coordination', to: 'Shared information' },
    { from: 'Increasing operational complexity', to: 'Scalable operating models' },
  ],
  question: 'Which business do you want to own five years from today?',
  questionLead: 'Both may have the same opportunity. Only one has built the foundation to scale with confidence.',
  waiting: {
    title: 'Doing nothing is also a business decision.',
    costs: [
      { title: 'Time lost', text: 'Repetitive work consumes the hours your people could spend serving customers and improving the business.' },
      { title: 'Opportunity lost', text: 'Slow response, fragmented customer journeys and limited insight can make it harder to win and retain business.' },
      { title: 'Cost compounded', text: 'Manual workarounds and disconnected systems become harder to change as the organisation grows.' },
      { title: 'People constrained', text: 'Teams spend energy coordinating tasks instead of using their judgement, creativity and expertise.' },
    ],
    footnote:
      "AI is changing what customers expect and what capable teams can achieve. The goal is not to adopt technology for its own sake; it is to avoid letting yesterday's operating model limit tomorrow's potential.",
  },
};

export const dimensions = {
  title: ['Transformation goes beyond', 'installing new technology.'],
  lead: 'We help align the business, its processes, technology and people, so change translates into measurable business progress.',
  items: [
    { name: 'Business Strategy', text: 'Identify growth opportunities, bottlenecks, digital maturity and the transformation priorities that matter most.' },
    { name: 'Process Transformation', text: 'Digitise repetitive workflows and connect departments, systems and processes into smoother ways of working.' },
    { name: 'AI Transformation', text: 'Apply AI assistants, intelligent workflows, predictive insights and automation to practical business needs.' },
    { name: 'Technology Transformation', text: 'Build modern applications, cloud infrastructure, integrations, data platforms and secure architecture.' },
    { name: 'Workforce Transformation', text: 'Equip employees to work confidently with AI, digital tools and modern business processes.' },
    { name: 'Business Expansion', text: 'Create repeatable operating models that support new customers, locations, services and revenue streams.' },
  ],
};

export const approach = {
  title: ['From business challenge', 'to lasting capability.'],
  stages: [
    { title: 'Discover', heading: 'Start from how you work', description: 'Understand your goals, customers, workflows, constraints and current technology.' },
    { title: 'Design', heading: 'Agree what comes first', description: 'Prioritise the opportunities and shape a practical roadmap, architecture and business case.' },
    { title: 'Build & Integrate', heading: 'Fit the solution to the business', description: 'Engineer tailored solutions, connect systems and introduce AI where it improves outcomes.' },
    { title: 'Secure & Enable', heading: 'Make it safe to adopt', description: 'Build in security, governance, testing and the skills your people need to adopt change.' },
    { title: 'Improve & Scale', heading: 'Keep raising the result', description: 'Measure impact, refine the solution and create a foundation for sustainable growth.' },
  ] satisfies Step[],
  cta: {
    title: 'Start with the business outcome, not a technology shopping list.',
    text: "Let's identify what is holding your business back and what it could become.",
    action: 'Explore your transformation',
  },
};

export const proposition = {
  title: ['Your business is unique.', 'Your solution should be too.'],
  lead: "We don't bring you another off-the-shelf product and ask your business to fit around it.",
  text: 'SK Labs works with you to understand how your business creates value, where friction exists and what growth requires. Then we design, engineer and integrate a tailored solution using modern AI capabilities, secure architecture and the right technology for your needs.',
  points: [
    'Built around your processes',
    'Designed to integrate with your environment',
    'AI-enabled where it creates real value',
    'Secure, scalable and supportable',
  ],
};

export const philosophy = {
  title: ['Three ideas.', 'One way of working.'],
  concepts: [
    {
      id: 'skills',
      name: 'Skills',
      heading: 'Build the capability to move forward.',
      text: 'We develop the technical, digital, professional and leadership skills that help individuals and teams adapt, innovate and perform in a rapidly changing business environment.',
    },
    {
      id: 'knowledge',
      name: 'Knowledge',
      heading: 'Turn expertise into better decisions.',
      text: 'We combine industry experience, technology insight and practical research to understand challenges, choose the right tools and guide organisations towards smarter decisions.',
    },
    {
      id: 'labs',
      name: 'Labs',
      heading: 'Experiment, engineer and transform.',
      text: 'We bring ideas to life through discovery, prototyping, software engineering, AI adoption and continuous improvement, testing what works and scaling solutions that deliver value.',
    },
  ],
  centre: 'Measurable value',
} as const;

export const audience = {
  title: ['Designed around', 'your reality.'],
  groups: [
    {
      name: 'Startups & Product Teams',
      text: 'Build and scale digital products, add AI capabilities and access engineering expertise.',
      cta: 'Talk about your product',
      service: 'software-engineering',
    },
    {
      name: 'Enterprises & Business Leaders',
      text: 'Modernise operations, adopt AI responsibly, strengthen cyber resilience and improve productivity.',
      cta: 'Talk about your organisation',
      service: 'enterprise-ai-transformation',
    },
    {
      name: 'Individuals & Learning Teams',
      text: 'Build future-ready technical skills, leadership confidence and high-performing team habits.',
      cta: 'Talk about learning',
      service: 'future-skills',
    },
  ],
};

export const contact = {
  title: ['Bring us your challenge.', "Let's create the outcome."],
  lead: 'Share a little about your requirement. Our team will help identify the right experience and next step.',
  topics: [
    'Project discovery and consultation',
    'AI opportunity and readiness discussions',
    'Cyber security assessment and advisory',
    'Corporate training and productivity programmes',
  ],
};

export const closingCta = {
  title: 'Your next chapter starts with the right question.',
  text: "Tell us what you want to build, transform, secure or learn. We'll help you find a practical way forward.",
  action: 'Talk to SK Labs',
};
