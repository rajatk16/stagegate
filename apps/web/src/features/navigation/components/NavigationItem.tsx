import { Link, useLocation } from 'react-router';

import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui';
import { cn } from '@/lib';

import { isNavigationItemActive } from '../lib';

import type { NavigationItemDefinition } from '../types';

interface Props {
  item: NavigationItemDefinition;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export const NavigationItem = ({ item, collapsed = false, onNavigate }: Props) => {
  const { pathname } = useLocation();

  const active = isNavigationItemActive(pathname, item.href, item.match);

  const Icon = item.icon;

  const link = (
    <Link
      to={item.href}
      onClick={onNavigate}
      aria-label={item.label}
      aria-current={active ? 'page' : undefined}
      className={cn(
        `flex h-10 min-w-0 items-center gap-3 rounded-md text-sm font-medium transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none`,
        collapsed ? 'justify-center px-2' : 'px-3',
        active
          ? 'bg-accent text-accent-foreground'
          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
      )}
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {!collapsed && <span className="truncate">{item.label}</span>}
    </Link>
  );

  if (!collapsed) {
    return link;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{link}</TooltipTrigger>
      <TooltipContent side="right">{item.label}</TooltipContent>
    </Tooltip>
  );
};
