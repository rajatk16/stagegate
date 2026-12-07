import { Outlet } from 'react-router';

import { StageGateLogo } from '@/components/branding';

export const AuthLayout = () => (
  <div className="flex min-h-dvh flex-col bg-background">
    <header className="flex justify-start px-6 py-8">
      <StageGateLogo />
    </header>

    <main className="flex flex-1 items-center justify-center py-8">
      <Outlet />
    </main>
    <footer className="px-6 py-6 text-center text-xs text-muted-foreground">
      © {new Date().getFullYear()} StageGate
    </footer>
  </div>
);
