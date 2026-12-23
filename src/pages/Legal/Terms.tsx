import { terms } from '@/content/legal';
import { pageSeo } from '@/content/seoContent';
import { LegalPage } from './LegalPage';

export default function Terms() {
  return <LegalPage document={terms} seo={pageSeo.terms} path="/terms" />;
}
