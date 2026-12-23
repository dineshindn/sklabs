import { Formation } from '@/galaxy/anchors';
import type { IndustryId } from '@/types/industry';
import { industryLook } from '@/utils/constants';

/** Reserves space for an industry's 3D symbol. */
export function IndustryFormation({ id, className }: { id: IndustryId; className?: string }) {
  return <Formation {...industryLook[id]} scale={0.8} className={className} />;
}
