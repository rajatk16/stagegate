import { Separator } from '@/components/ui';
import { LogoutButton } from '@/features/auth';

import { AppBreadCrumbs } from './AppBreadcrumbs';
import { MobileSidebar } from './MobileSidebar';
import { SidebarToggle } from './SidebarToggle';
import { ThemeToggle } from './ThemeToggle';
import { UserMenu } from './UserMenu';

import type { Workspace } from '../types';

interface Props {
  workspace: Workspace;
}

export const TopNavigation = ({ workspace }: Props) => (
  <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-2 border-b bg-background/95 px-3 backdrop-blur sm:px-6">
    <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
      <MobileSidebar workspace={workspace} />
      <SidebarToggle />

      <Separator orientation="vertical" className="h-5" />
      <AppBreadCrumbs />
    </div>
    <div className="flex shrink-0 items-center gap-1 sm:gap-2">
      <ThemeToggle />
      <UserMenu />
      <Separator orientation="vertical" className="hidden h-5 sm:block" />
      <LogoutButton />
    </div>
  </header>
);
