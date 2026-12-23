import { intake } from '@/content/homepage';
import { getService } from '@/content/services';
import type { EnquiryDraft, IntakeBrief } from '@/types/contact';
import type { IntakeValues } from '@/utils/validation';

const serviceForPriority = (priority: string) => {
  const match = intake.priorities.find((option) => option.value === priority);
  if (!match) return '';
  return match.service ? getService(match.service).name : 'Technology Consulting';
};

const formatBrief = (brief: IntakeBrief) =>
  [
    `Priority: ${brief.priority}`,
    `Business challenge: ${brief.challenge}`,
    `Desired outcome: ${brief.outcome}`,
    `Preferred start: ${brief.timeframe}`,
  ].join('\n');

/** Turn completed intake answers into the structured enquiry the contact form takes over. */
export function createEnquiryDraft(values: IntakeValues): EnquiryDraft {
  const { priority, challenge, outcome, timeframe, name, email, company } = values;
  const brief: IntakeBrief = { priority, challenge, outcome, timeframe };
  return {
    name,
    email,
    company,
    service: serviceForPriority(priority),
    message: formatBrief(brief),
    source: 'smart-intake',
    intake: brief,
  };
}
