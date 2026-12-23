import { Suspense } from 'react';
import { Outlet } from 'react-router';

import { StageGateLogo } from '@/components/branding/StageGateLogo';
import { PageLoader } from '@/components/common/PageLoader';
import { SkipToContent } from '@/components/common/SkipToContent';
import { ThemeToggle } from '@/features/navigation/components/ThemeToggle';

export const AuthLayout = () => (
  <div className="flex min-h-dvh flex-col bg-muted/30 text-foreground">
    <SkipToContent />
    <header className="flex h-16 shrink-0 items-center justify-between border-b bg-background px-4 sm:px-8">
      <StageGateLogo />
      <ThemeToggle />
    </header>

    <main
      id="main-content"
      tabIndex={-1}
      className="flex min-w-0 flex-1 flex-col items-center justify-center py-8 focus:outline-none sm:py-12"
    >
      <Suspense fallback={<PageLoader />}>
        <Outlet />
      </Suspense>
    </main>

    <footer className="shrink-0 px-4 py-6 text-center text-xs text-muted-foreground">
      &copy; {new Date().getFullYear()} StageGate. All rights reserved.
    </footer>
  </div>
);
