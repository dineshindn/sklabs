import { services } from '@/content/services';
import type { ShapeId } from '@/galaxy/formations';
import type { RampId } from '@/galaxy/palette';
import type { IndustryId } from '@/types/industry';
import type { PillarId } from '@/types/service';

export const SECTION_IDS = {
  ecosystem: 'ecosystem',
  intake: 'smart-intake',
  contact: 'contact',
} as const;

/** Options in the contact form's service field. */
export const enquiryServices = [...services.map((service) => service.name), 'Technology Consulting', 'Strategic Partnership'];

/** Accent per pillar. Classes are written out in full so Tailwind can find them. */
export const pillarAccent: Record<PillarId, { text: string; bg: string; stroke: string }> = {
  engineering: { text: 'text-eng', bg: 'bg-eng', stroke: 'var(--color-eng)' },
  ai: { text: 'text-ai', bg: 'bg-ai', stroke: 'var(--color-ai)' },
  security: { text: 'text-sec', bg: 'bg-sec', stroke: 'var(--color-sec)' },
  academy: { text: 'text-aca', bg: 'bg-aca', stroke: 'var(--color-aca)' },
};

/** The shape the galaxy forms for each service. */
export const pillarShape: Record<PillarId, ShapeId> = {
  engineering: 'cubes',
  ai: 'brain',
  security: 'shield',
  academy: 'ascent',
};

/** Shape and colours for each industry. Flat-fronted shapes sway instead of turning. */
export const industryLook: Record<IndustryId, { shape: ShapeId; colors: RampId; turn: 'spin' | 'sway' }> = {
  manufacturing: { shape: 'gears', colors: 'engineering', turn: 'sway' },
  healthcare: { shape: 'dna', colors: 'academy', turn: 'spin' },
  retail: { shape: 'bag', colors: 'ai', turn: 'sway' },
  banking: { shape: 'bank', colors: 'ice', turn: 'sway' },
  professional: { shape: 'briefcase', colors: 'engineering', turn: 'sway' },
  education: { shape: 'cap', colors: 'academy', turn: 'sway' },
  logistics: { shape: 'globe', colors: 'security', turn: 'spin' },
  technology: { shape: 'rocket', colors: 'ai', turn: 'spin' },
};
