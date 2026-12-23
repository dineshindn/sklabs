import { useContext, useEffect, useRef } from 'react';
import type { PageSeo } from '@/types/seo';
import { applyHead } from './head';
import { HeadContext } from './HeadContext';

/** Declares a page's metadata and structured data. Render once per page. */
export function SEO(props: PageSeo) {
  const collect = useContext(HeadContext);
  collect?.(props);

  const latest = useRef(props);
  useEffect(() => {
    latest.current = props;
  });
  useEffect(() => {
    applyHead(latest.current);
  }, [props.path, props.title]);

  return null;
}
