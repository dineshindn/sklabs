import { privacyPolicy } from '@/content/legal';
import { pageSeo } from '@/content/seoContent';
import { LegalPage } from './LegalPage';

export default function Privacy() {
  return <LegalPage document={privacyPolicy} seo={pageSeo.privacy} path="/privacy-policy" />;
}
