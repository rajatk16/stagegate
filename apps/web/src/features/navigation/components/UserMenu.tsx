import { ChevronsUpDown, Settings, ShieldCheck, UserRound } from 'lucide-react';
import { Link } from 'react-router';

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui';
import { UserAvatar } from '@/features/userSettings';

import { useNavigationUser } from '../hooks';

export const UserMenu = () => {
  const user = useNavigationUser();

  if (!user) {
    return null;
  }

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          aria-label="Open account menu"
          className="h-10 gap-2 px-2"
        >
          <UserAvatar
            key={`${user.userId}:${user.avatarUrl ?? ''}`}
            userId={user.userId}
            displayName={user.displayName}
            avatarUrl={user.avatarUrl}
            className="size-8"
          />
          <span className="hidden max-w-32 truncate text-sm font-medium xl:inline">
            {user.displayName}
          </span>
          <ChevronsUpDown
            className="hidden size-3.5 text-muted-foreground xl:block"
            aria-hidden="true"
          />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuLabel className="font-normal">
          <div className="space-y-1">
            <p className="truncate text-sm font-medium">{user.displayName}</p>
            <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          </div>
        </DropdownMenuLabel>

        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/app/settings/profile">
            <UserRound className="mr-2 size-4" />
            Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/app/settings/preferences">
            <Settings className="mr-2 size-4" />
            Preferences
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to="/app/security">
            <ShieldCheck className="mr-2 size-4" />
            Account security
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/">StageGate home</Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
