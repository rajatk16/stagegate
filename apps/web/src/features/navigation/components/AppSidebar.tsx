import { cn } from '@/lib';
import { useSidebarCollapsed } from '@/stores/preferences.store';

import { SidebarContent } from './SidebarContent';

import type { Workspace } from '../types';

interface Props {
  workspace: Workspace;
}

export const AppSidebar = (props: Props) => {
  const collapsed = useSidebarCollapsed();

  return (
    <aside
      id="desktop-sidebar"
      aria-label="Application sidebar"
      className={cn(
        'sticky top-0 hidden h-dvh shrink-0 flex-col border-r bg-background motion-safe:transition-[width] motion-safe:duration-200 lg:flex',
        collapsed ? 'w-19' : 'w-64',
      )}
    >
      <SidebarContent workspace={props.workspace} collapsed={collapsed} />
    </aside>
  );
};
