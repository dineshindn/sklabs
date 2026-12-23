import type { Enquiry } from '@/types/contact';
import { ApiError, postJson } from './apiClient';

/** Endpoint contract: POST {VITE_API_BASE_URL}/enquiries with an `Enquiry` body, 2xx on success. */
export const submitEnquiry = (enquiry: Enquiry) => postJson('/enquiries', enquiry);

export function describeSubmitError(error: unknown): string {
  const kind = error instanceof ApiError ? error.kind : 'server';
  switch (kind) {
    case 'network':
      return "We couldn't reach the server, so your enquiry was not sent. Check your connection and try again.";
    case 'timeout':
      return 'The server took too long to reply, so we cannot confirm your enquiry was sent. Please try again.';
    case 'rejected':
      return 'The server did not accept this enquiry. Check the details and try again.';
    default:
      return 'Something went wrong on our side and your enquiry was not sent. Please try again shortly.';
  }
}

/** Plain-text version of an enquiry, for the copy button. */
export const formatEnquiry = (enquiry: Enquiry) =>
  [
    `Name: ${enquiry.name}`,
    enquiry.company && `Company: ${enquiry.company}`,
    `Email: ${enquiry.email}`,
    enquiry.phone && `Phone: ${enquiry.phone}`,
    `Service: ${enquiry.service}`,
    enquiry.message && `\n${enquiry.message}`,
  ]
    .filter(Boolean)
    .join('\n');
