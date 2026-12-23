import { matchPath } from 'react-router';
import { articles } from '@/content/insights';
import { servicePath, services } from '@/content/services';
import { lazyPage, type PageComponent } from './lazyPage';

interface AppRoute {
  path: string;
  Page: PageComponent;
  /** Concrete URLs to prerender. Omit for the catch-all. */
  prerender?: string[];
  /** Left out of sitemap.xml. */
  hidden?: boolean;
}

/** To add a page: create it in pages/, then add one entry here. */
export const routes: AppRoute[] = [
  { path: '/', Page: lazyPage(() => import('@/pages/Home')), prerender: ['/'] },
  { path: '/services', Page: lazyPage(() => import('@/pages/Services')), prerender: ['/services'] },
  {
    path: '/services/:slug',
    Page: lazyPage(() => import('@/pages/Services/ServiceDetail')),
    prerender: services.map(servicePath),
  },
  { path: '/industries', Page: lazyPage(() => import('@/pages/Industries')), prerender: ['/industries'] },
  { path: '/about', Page: lazyPage(() => import('@/pages/About')), prerender: ['/about'] },
  { path: '/contact', Page: lazyPage(() => import('@/pages/Contact')), prerender: ['/contact'] },
  { path: '/insights', Page: lazyPage(() => import('@/pages/Insights')), prerender: ['/insights'] },
  {
    path: '/insights/:slug',
    Page: lazyPage(() => import('@/pages/Insights/ArticleDetail')),
    prerender: articles.map((article) => `/insights/${article.slug}`),
  },
  {
    path: '/privacy-policy',
    Page: lazyPage(() => import('@/pages/Legal/Privacy')),
    prerender: ['/privacy-policy'],
    hidden: true,
  },
  { path: '/terms', Page: lazyPage(() => import('@/pages/Legal/Terms')), prerender: ['/terms'], hidden: true },
  { path: '*', Page: lazyPage(() => import('@/pages/NotFound')) },
];

/** Load the code for a URL ahead of rendering it. */
export const preloadRoute = (pathname: string) =>
  routes.find((route) => matchPath(route.path, pathname))?.Page.preload() ?? Promise.resolve();
