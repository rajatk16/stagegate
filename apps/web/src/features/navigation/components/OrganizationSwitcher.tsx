import { Building2 } from 'lucide-react';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui';
import { cn } from '@/lib';

interface Props {
  collapsed?: boolean;
}

export const OrganizationSwitcher = ({ collapsed = false }: Props) => {
  const placeholder = (
    <div
      className={cn(
        'flex min-w-0 items-center gap-3 rounded-lg border bg-muted/30 p-2.5',
        collapsed ? 'justify-center' : '',
      )}
    >
      <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-muted">
        <Building2 className="size-4 text-muted-foreground" aria-hidden="true" />
      </div>
      {!collapsed && (
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium">Organizer Workspace</p>
          <p className="truncate text-xs text-muted-foreground">Organizations coming soon</p>
        </div>
      )}
      {collapsed && <span className="sr-only">Organization management coming soon</span>}
    </div>
  );

  if (!collapsed) {
    return placeholder;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <div>{placeholder}</div>
      </TooltipTrigger>
      <TooltipContent side="right">Organization management coming soon</TooltipContent>
    </Tooltip>
  );
};
