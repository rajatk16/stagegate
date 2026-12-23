import { ArrowLeftRight } from 'lucide-react';
import { Link } from 'react-router';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui';
import { cn } from '@/lib';

import { getAlternativeWorkspace, getWorkspaceConfig } from '../config';

import type { Workspace } from '../types';

interface Props {
  workspace: Workspace;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export const WorkspaceSwitcher = ({ workspace, collapsed = false, onNavigate }: Props) => {
  const alternative = getWorkspaceConfig(getAlternativeWorkspace(workspace));

  const label = `Switch to ${alternative.label.toLowerCase()}`;

  const link = (
    <Link
      to={alternative.rootPath}
      onClick={onNavigate}
      aria-label={label}
      className={cn(
        'flex h-10 items-center gap-3 rounded-md text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
        collapsed ? 'justify-center px-2' : 'px-3',
      )}
    >
      <ArrowLeftRight className="size-4 shrink-0" aria-hidden="true" />
      {!collapsed && <span className="truncate">{label}</span>}
    </Link>
  );

  if (!collapsed) {
    return link;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
};
