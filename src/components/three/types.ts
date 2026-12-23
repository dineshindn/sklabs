import type { RefObject } from 'react';

/** 0 at the top of the hero, 1 once it has scrolled away. Read inside useFrame. */
export type SceneProgress = RefObject<number>;
