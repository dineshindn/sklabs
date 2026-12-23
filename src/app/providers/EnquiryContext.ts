import { createContext, useContext } from 'react';
import type { EnquiryDraft } from '@/types/contact';

interface EnquiryContextValue {
  draft: EnquiryDraft | null;
  setDraft: (draft: EnquiryDraft | null) => void;
}

export const EnquiryContext = createContext<EnquiryContextValue | null>(null);

/** The enquiry handed from Smart Intake to the contact form. Kept in memory only. */
export function useEnquiry() {
  const value = useContext(EnquiryContext);
  if (!value) throw new Error('useEnquiry must be used inside EnquiryProvider');
  return value;
}
