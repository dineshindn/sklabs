export interface LegalDocument {
  title: string;
  /** Shown at the top while the final legal text is outstanding. Set to null once approved. */
  notice: string | null;
  sections: { heading: string; text: string }[];
}

/**
 * These describe only what this website does. They are not a substitute for
 * reviewed legal text: replace them, clear `notice`, and remove `noindex` in
 * pages/Legal/LegalPage.tsx and `hidden` in app/router.tsx before launch.
 */
export const privacyPolicy: LegalDocument = {
  title: 'Privacy Policy',
  notice: 'The full privacy policy is being prepared. Until it is published, this page describes how the website itself behaves.',
  sections: [
    {
      heading: 'Information you enter',
      text: 'The guided intake and contact form ask for your name, business email, company, phone number and details of your requirement. What you type stays in your browser tab until you submit the contact form, and is lost if you close or reload the page.',
    },
    {
      heading: 'How it is used',
      text: 'Details submitted through the contact form are used to respond to your enquiry.',
    },
    {
      heading: 'Cookies and tracking',
      text: 'This website does not set cookies, run analytics or load advertising scripts.',
    },
  ],
};

export const terms: LegalDocument = {
  title: 'Terms and Conditions',
  notice: 'The full terms and conditions are being prepared.',
  sections: [
    {
      heading: 'About this website',
      text: 'The content on this website describes the services of SK Labs in general terms. It is provided for information and is not an offer or a contract. The scope of any engagement is agreed separately in writing.',
    },
  ],
};
