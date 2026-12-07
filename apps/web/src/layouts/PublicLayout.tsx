import { Outlet } from 'react-router';

import { RouteFocus } from '@/components/common';
import { PublicHeader } from '@/components/navigation';

export const PublicLayout = () => (
  <div className="flex min-h-screen flex-col bg-background">
    <PublicHeader />

    <main id="main-content" tabIndex={-1} className="flex-1 focus:outline-none">
      <RouteFocus />
      <Outlet />
    </main>

    <footer className="border-t">
      <div className="mx-auto flex max-w-7xl items-center justify-center px-4 py-6">
        <p className="text-sm text-muted-foreground">
          © {new Date().getFullYear()} StageGate. All rights reserved.
        </p>
      </div>
    </footer>
  </div>
);
