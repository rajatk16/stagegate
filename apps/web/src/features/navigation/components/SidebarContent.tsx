import { StageGateLogo } from '@/components/branding';
import { Separator } from '@/components/ui';
import { cn } from '@/lib';

import { getWorkspaceConfig, getWorkspaceNavigation } from '../config';

import { NavigationGroup } from './NavigationGroup';
import { OrganizationSwitcher } from './OrganizationSwitcher';
import { WorkspaceSwitcher } from './WorkspaceSwitcher';

import type { Workspace } from '../types';

interface Props {
  workspace: Workspace;
  collapsed?: boolean;
  onNavigate?: () => void;
  showBrand?: boolean;
}

export const SidebarContent = ({
  workspace,
  collapsed = false,
  onNavigate,
  showBrand = true,
}: Props) => {
  const config = getWorkspaceConfig(workspace);

  const navigation = getWorkspaceNavigation(workspace);

  const WorkspaceIcon = config.icon;

  return (
    <div className="flex h-full min-h-0 flex-col">
      {showBrand && (
        <div
          className={cn(
            'flex h-16 shrink-0 items-center border-b',
            collapsed ? 'justify-center px-2' : 'px-4',
          )}
        >
          <StageGateLogo href={config.rootPath} collapsed={collapsed} />
        </div>
      )}

      <div className="shrink-0 p-3">
        {workspace === 'organizer' ? (
          <OrganizationSwitcher collapsed={collapsed} />
        ) : (
          <div
            className={cn(
              'flex items-center gap-3 rounded-lg border bg-muted/30 p-2.5',
              collapsed ? 'justify-center' : '',
            )}
          >
            <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
              <WorkspaceIcon className="size-4" aria-hidden="true" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">Speaker workspace</p>

                <p className="truncate text-xs text-muted-foreground">Personal workspace</p>
              </div>
            )}
            {collapsed && <span className="sr-only">Speaker workspace</span>}
          </div>
        )}
      </div>
      <nav
        aria-label={`${config.label} navigation`}
        className="min-h-0 flex-1 space-y-6 overflow-y-auto px-3 py-4"
      >
        {navigation.map((group) => (
          <NavigationGroup
            key={group.id}
            group={group}
            collapsed={collapsed}
            {...(onNavigate ? { onNavigate } : {})}
          />
        ))}
      </nav>

      <div className="shrink-0 p-3">
        <Separator className="mb-3" />
        <WorkspaceSwitcher
          workspace={workspace}
          collapsed={collapsed}
          {...(onNavigate ? { onNavigate } : {})}
        />
      </div>
    </div>
  );
};
