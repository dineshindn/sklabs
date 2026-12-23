import { createContext } from 'react';
import type { PageSeo } from '@/types/seo';

/** Provided only while prerendering, to hand the page's metadata to the build script. */
export const HeadContext = createContext<((seo: PageSeo) => void) | null>(null);
