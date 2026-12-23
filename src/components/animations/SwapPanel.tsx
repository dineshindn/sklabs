import { AnimatePresence } from 'motion/react';
import * as m from 'motion/react-m';
import type { ReactNode } from 'react';

interface SwapPanelProps {
  /** Changing this swaps the content. */
  panelKey: string | number;
  children: ReactNode;
  className?: string;
}

/** Cross-fades between pieces of content that share one slot. */
export function SwapPanel({ panelKey, children, className }: SwapPanelProps) {
  return (
    <AnimatePresence mode="wait" initial={false}>
      <m.div
        key={panelKey}
        className={className}
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10, transition: { duration: 0.16 } }}
      >
        {children}
      </m.div>
    </AnimatePresence>
  );
}
