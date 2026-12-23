import { Suspense } from 'react';
import { Outlet } from 'react-router';

import { PageLoader } from '@/components/common/PageLoader';
import { SkipToContent } from '@/components/common/SkipToContent';
import { PublicFooter } from '@/features/navigation/components/PublicFooter';
import { PublicHeader } from '@/features/navigation/components/PublicHeader';

export const PublicLayout = () => (
  <div className="flex min-h-dvh flex-col bg-background text-foreground">
    <SkipToContent />

    <PublicHeader />

    <main id="main-content" tabIndex={-1} className="min-w-0 flex-1 focus:outline-none">
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </main>

    <PublicFooter />
  </div>
);
