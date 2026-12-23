import type { PillarId, Service } from '@/types/service';

export const services: Service[] = [
  {
    id: 'engineering',
    slug: 'software-engineering',
    number: '01',
    name: 'Software Engineering',
    pillar: 'Create & Engineer',
    experience: 'Software Engineering Workspace',
    tagline: 'Build intelligent products',
    positioning: 'From product vision to production-ready software.',
    headline: 'Build, modernise and manage software with confidence.',
    lead: 'A complete engineering partner for organisations that need to create new digital products, improve existing applications or run critical software reliably. We combine product thinking, modern architecture, automation and AI-assisted engineering across the full delivery lifecycle.',
    definition: {
      question: 'What services are included in software engineering?',
      answer:
        'Software engineering at SK Labs covers the full delivery lifecycle: product discovery and business analysis, UI/UX design, web, mobile and enterprise development, APIs and microservices, AI-powered features, legacy modernisation, QA automation, DevOps and CI/CD, and ongoing maintenance and managed services.',
    },
    groups: [
      {
        title: 'What we deliver',
        items: [
          {
            title: 'Product discovery and business analysis',
            description: 'Turn a business need into clear requirements, priorities and a scope your team can build against.',
          },
          {
            title: 'UI/UX design and design systems',
            description: 'Prototype early, test the flow, then carry it into a design system that keeps every screen consistent.',
          },
          {
            title: 'Web, mobile and enterprise development',
            description: 'Customer-facing products and internal business applications, engineered for the people who use them daily.',
          },
          {
            title: 'APIs, microservices and integration',
            description: 'Connect systems through well-defined services so information moves without manual re-entry.',
          },
          {
            title: 'AI-powered applications',
            description: 'Copilots and intelligent features built into the product where they help the user get something done.',
          },
          {
            title: 'Legacy modernisation and cloud migration',
            description: 'Re-platform and restructure ageing applications in stages, while the business keeps running.',
          },
          {
            title: 'QA automation and reliability',
            description: 'Automated testing, performance checks and reliability engineering that catch problems before release.',
          },
          {
            title: 'DevOps, CI/CD and cloud operations',
            description: 'Repeatable pipelines and release engineering, so shipping becomes routine.',
          },
          {
            title: 'Maintenance and managed services',
            description: 'L2/L3 support, application maintenance and continuous improvement after launch.',
          },
        ],
      },
    ],
    supporting: {
      title: 'Engagement models',
      items: [
        'Build a new product or business application',
        'Enhance, integrate or modernise an existing platform',
        'Dedicated engineering team or project-based delivery',
        'Application support and continuous improvement',
        'Architecture review and technical due diligence',
      ],
    },
    outcomes: ['Faster delivery', 'Better quality', 'Lower technical debt', 'Scalable products'],
    cta: 'Discuss a software project',
    faqs: [
      {
        question: 'Can SK Labs improve an application we already have?',
        answer:
          'Yes. We enhance, integrate and modernise existing platforms, including re-platforming, cloud migration and paying down technical debt. An architecture review is often a useful first step.',
      },
      {
        question: 'Do you work as a dedicated team or on a project basis?',
        answer:
          'Both. You can engage a dedicated engineering team, commission a defined project, or bring us in for application support and continuous improvement.',
      },
      {
        question: 'What happens after the software goes live?',
        answer:
          'We can continue with L2/L3 support, application maintenance, cloud operations and ongoing improvement through managed services.',
      },
    ],
    seo: {
      title: 'Software Engineering Services | SK Labs',
      description:
        'Product discovery, UI/UX, web, mobile and enterprise development, APIs, legacy modernisation, QA automation, DevOps and managed services from SK Labs.',
    },
  },
  {
    id: 'ai',
    slug: 'enterprise-ai-transformation',
    number: '02',
    name: 'Enterprise AI Transformation',
    pillar: 'Transform & Enable',
    experience: 'Enterprise AI Transformation Hub',
    tagline: 'Enable AI-powered work',
    positioning: 'Turn AI potential into everyday business value.',
    headline: 'Make AI work across your organisation.',
    lead: 'Move from isolated AI experiments to a practical, enterprise-wide capability. We help identify high-value use cases, select the right tools and models, integrate AI into workflows, and enable employees to use AI responsibly and productively.',
    definition: {
      question: 'What is enterprise AI transformation?',
      answer:
        'Enterprise AI transformation is the move from isolated AI experiments to AI that works across an organisation. It combines strategy, assistants and agents, integration with systems such as CRM, ERP and HR, governance, and the training people need to use AI responsibly and productively.',
    },
    groups: [
      {
        title: 'What we deliver',
        items: [
          {
            title: 'AI strategy and maturity assessment',
            description: 'See where you stand, map the opportunities and agree a roadmap that starts with the most valuable use cases.',
          },
          {
            title: 'Generative AI assistants',
            description: 'Assistants that draft, summarise and answer, shaped around the tasks your teams repeat every day.',
          },
          {
            title: 'Enterprise copilots',
            description: 'AI support inside the business applications people already have open.',
          },
          {
            title: 'Agentic AI and multi-agent systems',
            description: 'Agents that coordinate multi-step work, with people approving the decisions that matter.',
          },
          {
            title: 'Intelligent workflow automation',
            description: 'Business process automation and document processing that take repetitive handling off your team.',
          },
          {
            title: 'RAG and enterprise knowledge search',
            description: 'Private knowledge bases that ground answers in your own documents and respect who may see them.',
          },
          {
            title: 'CRM, ERP and HR integrations',
            description: 'Connect AI to CRM, ERP, HR, service desk and other business systems, so it acts on current information.',
          },
          {
            title: 'Responsible AI and governance',
            description: 'Access control, usage policies and oversight that let you adopt AI without losing control of it.',
          },
          {
            title: 'Adoption and productivity optimisation',
            description: 'Change enablement, productivity measurement and cost-aware choice of models, platforms and tools.',
          },
        ],
      },
    ],
    supporting: {
      title: 'Where AI can help',
      items: [
        'Sales, marketing and customer engagement',
        'HR, recruitment and employee services',
        'Finance, procurement and document operations',
        'IT service management and knowledge support',
        'Operations, reporting and management insights',
      ],
    },
    outcomes: ['Higher productivity', 'Faster decisions', 'Reduced repetitive work', 'Measurable AI adoption'],
    cta: 'Plan your AI transformation',
    faqs: [
      {
        question: 'How can businesses implement AI?',
        answer:
          'Start with an assessment of current maturity and a short list of high-value use cases. Choose suitable models and tools, integrate them into one real workflow, put access control and governance in place, train the people involved, then measure the result before extending it.',
      },
      {
        question: 'How can AI automation improve business operations?',
        answer:
          'AI automation reduces repetitive handling of documents, requests and reports, and brings information from several systems together so people can decide sooner. It works best where the process is understood and the exceptions still reach a person.',
      },
      {
        question: 'What is the difference between an AI assistant and an AI agent?',
        answer:
          'An assistant responds when someone asks, for example by drafting a reply or finding a policy. An agent carries out a sequence of steps towards a goal, using connected systems, with checks and approvals where you need them.',
      },
      {
        question: 'How do you keep company data under control?',
        answer:
          'Responsible AI is part of the design. That covers private knowledge bases, access control, governance and clear usage practices, alongside the choice of model and platform.',
      },
    ],
    seo: {
      title: 'Enterprise AI Transformation Services | SK Labs',
      description:
        'AI strategy, assistants, copilots, agentic AI, workflow automation, RAG knowledge search, CRM/ERP/HR integration and responsible AI governance from SK Labs.',
    },
  },
  {
    id: 'security',
    slug: 'cyber-security',
    number: '03',
    name: 'Cyber Security',
    pillar: 'Protect & Build Trust',
    experience: 'Cyber Security Consulting & Support',
    tagline: 'Protect digital trust',
    positioning: 'Protect your business, identities and digital assets.',
    headline: 'Security engineered into every layer.',
    lead: 'Strengthen cyber resilience with practical advisory, architecture, implementation and ongoing technical support. We help organisations reduce exposure, improve security operations and embed security into cloud, applications, identities and business transformation programmes.',
    definition: {
      question: 'What do cyber security services from SK Labs cover?',
      answer:
        'SK Labs provides cyber security consulting, implementation and ongoing support: strategy and risk assessment, Zero Trust architecture, identity and access management, privileged access, AWS, Azure and hybrid cloud security, DevSecOps, vulnerability management, SIEM and SOC integration, and governance and compliance.',
    },
    groups: [
      {
        title: 'Consulting and implementation',
        items: [
          {
            title: 'Cyber security strategy',
            description: 'Risk assessment and a prioritised roadmap tied to what the business most needs to protect.',
          },
          {
            title: 'Security architecture and Zero Trust',
            description: 'Defence-in-depth design in which every request is verified, wherever it comes from.',
          },
          {
            title: 'IAM, IGA, SSO and MFA',
            description: 'The right people get the right access, with one secure way in and a clear record of who holds what.',
          },
          {
            title: 'Privileged access management',
            description: 'Tighter control of powerful accounts across the whole identity lifecycle.',
          },
          {
            title: 'AWS, Azure and hybrid cloud security',
            description: 'Consistent controls and posture across cloud providers and your own infrastructure.',
          },
          {
            title: 'Application security and DevSecOps',
            description: 'Secure SDLC practices that find weaknesses while the code is still being written.',
          },
          {
            title: 'Vulnerability management',
            description: 'Find, rank and track weaknesses through to a confirmed fix.',
          },
          {
            title: 'SIEM and SOC integration',
            description: 'Bring logs, alerts and threat detection together, so the signals that matter reach someone who can act.',
          },
          {
            title: 'Governance, risk and compliance',
            description: 'Policies, evidence and audit readiness that reflect how you really operate.',
          },
        ],
      },
    ],
    supporting: {
      title: 'Ongoing security operations support',
      items: [
        'Security platform administration and troubleshooting',
        'IAM and PAM operational support and access reviews',
        'Cloud and infrastructure security posture reviews',
        'Security control health checks and remediation tracking',
        'Incident response planning and tabletop exercises',
        'Security awareness and technical enablement',
      ],
    },
    outcomes: ['Reduced risk', 'Stronger identity controls', 'Improved visibility', 'Resilient operations'],
    cta: 'Discuss your security needs',
    faqs: [
      {
        question: 'Why is cyber security important for businesses?',
        answer:
          'Business now runs on connected systems, cloud services and digital identities, so a weakness in any of them can interrupt operations, expose information and damage trust. Good security lowers that risk and lets an organisation adopt new technology with confidence.',
      },
      {
        question: 'What is Zero Trust?',
        answer:
          'Zero Trust is a security approach that verifies every user, device and request instead of trusting anything because it is inside the network. In practice it relies on strong identity controls, least-privilege access and continuous monitoring.',
      },
      {
        question: 'Can you support security after implementation?',
        answer:
          'Yes. Ongoing support includes platform administration, IAM and PAM operations, access reviews, posture reviews, control health checks, incident response planning and awareness training.',
      },
    ],
    seo: {
      title: 'Cyber Security Consulting & Support | SK Labs',
      description:
        'Cyber security strategy, Zero Trust, IAM, PAM, AWS and Azure cloud security, DevSecOps, vulnerability management, SIEM/SOC integration and compliance support.',
    },
  },
  {
    id: 'academy',
    slug: 'future-skills',
    number: '04',
    name: 'Future Skills & Productivity Academy',
    pillar: 'Learn & Elevate',
    experience: 'Future Skills & Productivity Academy',
    tagline: 'Elevate people and performance',
    positioning: 'Build the skills and behaviours of tomorrow.',
    headline: 'Grow technical capability and human potential.',
    lead: 'A learning and development ecosystem for individuals, teams and organisations. We combine hands-on emerging technology training with distinctive people and productivity programmes that strengthen leadership, trust, communication, ownership and collaboration.',
    definition: {
      question: 'What is the Future Skills & Productivity Academy?',
      answer:
        'It is the SK Labs learning and development service for individuals, teams and organisations. It pairs technology training, such as generative AI, full-stack development, cloud, cyber security and data, with programmes in leadership, communication, collaboration and workplace productivity.',
    },
    groups: [
      {
        title: 'Technology learning',
        items: [
          {
            title: 'Generative AI and prompt engineering',
            description: 'Practical AI productivity for everyday work, from good prompts to sound judgement.',
          },
          {
            title: 'Agentic AI and automation',
            description: 'Understand, design and run AI agents and automation platforms.',
          },
          {
            title: 'Full-stack development',
            description: 'Software engineering and application development, learned by building.',
          },
          { title: 'Cloud and DevOps', description: 'Cloud, containers and platform engineering for modern delivery teams.' },
          { title: 'Cyber security', description: 'IAM, cloud security and secure development for technical staff.' },
          {
            title: 'Data engineering and analytics',
            description: 'From data pipelines to business intelligence that people use.',
          },
          {
            title: 'Role-based learning paths',
            description: 'Emerging technology workshops arranged around the role, not just the tool.',
          },
        ],
      },
      {
        title: 'People and productivity',
        items: [
          { title: 'Leadership development', description: 'Leadership, ownership and accountability at every level.' },
          { title: 'Communication', description: 'Clear communication and customer relationship excellence.' },
          { title: 'Trust and collaboration', description: 'Team bonding that carries over into daily work.' },
          { title: 'Workplace relationships', description: 'Conflict management and healthier working relationships.' },
          { title: 'Workplace productivity', description: 'Productivity habits for high-performance teams.' },
          { title: 'Team experiences', description: 'Corporate offsites with indoor and outdoor experiences.' },
          {
            title: 'Flexible corporate training',
            description: 'Online, offline and hybrid delivery for individuals and groups.',
          },
        ],
      },
    ],
    outcomes: ['Future-ready skills', 'Stronger teams', 'Better communication', 'Higher engagement'],
    cta: 'Explore training programmes',
    faqs: [
      {
        question: 'How can organisations improve workforce productivity?',
        answer:
          'Combine three things: tools that remove repetitive work, the skills to use those tools well, and team habits such as clear ownership and communication. The Academy addresses the skills and habits; our engineering and AI teams address the tools.',
      },
      {
        question: 'Who can join the programmes?',
        answer: 'Individuals, teams and whole organisations. Learning paths can be arranged by role, technology or team goal.',
      },
      {
        question: 'How is training delivered?',
        answer:
          'Online, offline or hybrid, for individuals and groups. Corporate offsites and indoor or outdoor team experiences are also available.',
      },
    ],
    seo: {
      title: 'Future Skills & Productivity Academy | SK Labs',
      description:
        'Corporate training in generative AI, full-stack development, cloud, cyber security and data, plus leadership, communication and team productivity programmes.',
    },
  },
];

export const servicePath = (service: Pick<Service, 'slug'>) => `/services/${service.slug}`;

export const getServiceBySlug = (slug: string | undefined) => services.find((service) => service.slug === slug);

export function getService(id: PillarId): Service {
  const service = services.find((item) => item.id === id);
  if (!service) throw new Error(`Unknown service: ${id}`);
  return service;
}
