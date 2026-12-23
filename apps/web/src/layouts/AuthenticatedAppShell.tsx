import { SkipToContent } from '@/components/common/SkipToContent';
import { TooltipProvider } from '@/components/ui';
import { AppSidebar } from '@/features/navigation/components/AppSidebar';
import { TopNavigation } from '@/features/navigation/components/TopNavigation';

import { AppContent } from './AppContent';

import type { Workspace } from '@/features/navigation/types';

interface Props {
  workspace: Workspace;
}

export const AuthenticatedAppShell = ({ workspace }: Props) => (
  <TooltipProvider delayDuration={200}>
    <div className="flex min-h-dvh bg-background text-foreground">
      <SkipToContent />

      <AppSidebar workspace={workspace} />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavigation workspace={workspace} />

        <AppContent />
      </div>
    </div>
  </TooltipProvider>
);
