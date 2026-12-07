import { PublicAuthActions } from '@/features/auth';

import { StageGateLogo } from '../branding';
import { ThemeToggle } from '../common';

export const PublicHeader = () => (
  <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur">
    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
      <StageGateLogo />

      <nav className="flex items-center gap-2" aria-label="Authentication navigation">
        <ThemeToggle />
        <PublicAuthActions />
      </nav>
    </div>
  </header>
);
