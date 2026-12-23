import { Link } from 'react-router';

import { StageGateLogo } from '@/components/branding';
import { PublicAuthActions } from '@/features/auth';

import { PublicMobileNavigation } from './PublicMobileNavigation';
import { ThemeToggle } from './ThemeToggle';

export const PublicHeader = () => (
  <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
    <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
      <StageGateLogo />

      <nav className="hidden items-center gap-6 md:flex" aria-label="Public navigation">
        <Link to="/" className="text-sm font-medium text-muted-foreground hover:text-foreground">
          Home
        </Link>
      </nav>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <div className="hidden items-center gap-2 md:flex">
          <PublicAuthActions />
        </div>
        <PublicMobileNavigation />
      </div>
    </div>
  </header>
);
