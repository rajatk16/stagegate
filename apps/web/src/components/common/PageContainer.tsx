import { cn } from 'cn';

import type { PropsWithChildren } from 'react';

type PageContainerSize = 'default' | 'narrow' | 'wide' | 'full';

interface Props {
  size?: PageContainerSize;
  className?: string;
}

const SIZE_CLASSES: Record<PageContainerSize, string> = {
  default: 'max-w-7xl',
  narrow: 'max-w-3xl',
  wide: 'max-w-[1600px]',
  full: 'max-w-none',
};

export const PageContainer = ({
  size = 'default',
  className = '',
  children,
}: PropsWithChildren<Props>) => (
  <div
    className={cn(
      'mx-auto w-full min-w-0 px-4 py-6 sm:px-6 lg:px-8 lg:py-8',
      SIZE_CLASSES[size],
      className,
    )}
  >
    {children}
  </div>
);
