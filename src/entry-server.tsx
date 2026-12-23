import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { App } from '@/app/App';
import { preloadRoute, routes } from '@/app/router';
import { siteConfig } from '@/content/siteConfig';
import { renderHead } from '@/seo/head';
import { HeadContext } from '@/seo/HeadContext';
import type { PageSeo } from '@/types/seo';

export const siteUrl = siteConfig.url;
export const pages = routes.flatMap((route) =>
  (route.prerender ?? []).map((path) => ({ path, inSitemap: !route.hidden })),
);

export async function render(path: string) {
  await preloadRoute(path);
  let seo: PageSeo | undefined;
  const html = renderToString(
    <StrictMode>
      <HeadContext value={(value) => (seo = value)}>
        <StaticRouter location={path}>
          <App />
        </StaticRouter>
      </HeadContext>
    </StrictMode>,
  );
  if (!seo) throw new Error(`${path} rendered without an <SEO> component`);
  return { html, head: renderHead(seo) };
}
