import { PanelLeftClose, PanelLeftOpen } from 'lucide-react';

import { Button, Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui';
import { useSidebarCollapsed, useToggleSidebar } from '@/stores/preferences.store';

export const SidebarToggle = () => {
  const collapsed = useSidebarCollapsed();
  const toggleSidebar = useToggleSidebar();

  const label = collapsed ? 'Expand sidebar' : 'Collapse sidebar';

  const Icon = collapsed ? PanelLeftOpen : PanelLeftClose;

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="hidden lg:inline-flex"
          aria-label={label}
          aria-expanded={!collapsed}
          aria-controls="desktop-sidebar"
          onClick={toggleSidebar}
        >
          <Icon className="size-4" aria-hidden="true" />
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
};
