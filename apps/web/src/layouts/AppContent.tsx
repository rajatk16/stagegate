import { Suspense } from 'react';
import { Outlet, useNavigation } from 'react-router';

import { ContentLoadingState } from '@/layouts';

export const AppContent = () => {
  const navigation = useNavigation();

  const isNavigating = navigation.state !== 'idle';

  return (
    <main
      id="main-content"
      tabIndex={-1}
      aria-busy={isNavigating}
      className="relative min-w-0 flex-1 bg-muted/20 focus:outline-none"
    >
      {isNavigating && (
        <div
          role="status"
          aria-label="Loading next page"
          className="pointer-events-none absolute inset-x-0 top-0 z-20 h-0.5 overflow-hidden"
        >
          <div aria-hidden="true" className="h-full w-full bg-primary motion-safe:animate-pulse" />
        </div>
      )}
      <Suspense fallback={<ContentLoadingState />}>
        <Outlet />
      </Suspense>
    </main>
  );
};
