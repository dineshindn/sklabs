export interface IntakeBrief {
  priority: string;
  challenge: string;
  outcome: string;
  timeframe: string;
}

/** The structured enquiry object sent to the API. */
export interface Enquiry {
  name: string;
  email: string;
  company: string;
  phone: string;
  service: string;
  message: string;
  source: 'contact-form' | 'smart-intake';
  intake?: IntakeBrief;
}

export type EnquiryDraft = Partial<Enquiry>;
