import { type ReactNode, useMemo, useState } from 'react';
import type { EnquiryDraft } from '@/types/contact';
import { EnquiryContext } from './EnquiryContext';

export function EnquiryProvider({ children }: { children: ReactNode }) {
  const [draft, setDraft] = useState<EnquiryDraft | null>(null);
  const value = useMemo(() => ({ draft, setDraft }), [draft]);
  return <EnquiryContext value={value}>{children}</EnquiryContext>;
}
