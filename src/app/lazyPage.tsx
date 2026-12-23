import { type ComponentType, lazy, useState } from 'react';

export interface PageComponent {
  (): React.ReactNode;
  preload: () => Promise<void>;
}

/**
 * React.lazy plus `preload`. A page that is already loaded renders without
 * suspending, which the prerenderer and hydration both rely on.
 */
export function lazyPage(load: () => Promise<{ default: ComponentType }>): PageComponent {
  let loaded: ComponentType | null = null;
  const loadOnce = async () => {
    const module = await load();
    loaded = module.default;
    return module;
  };
  const Lazy = lazy(loadOnce);

  const Page: PageComponent = () => {
    const [Component] = useState<ComponentType>(() => loaded ?? Lazy);
    return <Component />;
  };
  Page.preload = async () => {
    await loadOnce();
  };
  return Page;
}
