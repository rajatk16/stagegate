import { ChevronsUpDown, Home, LogOut, Settings, ShieldCheck, UserRound } from 'lucide-react';
import { Link } from 'react-router';
import { toast } from 'sonner';

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui';
import { ACCOUNT_ROUTES } from '@/features/account';
import { useAuthAction, useAuthSession } from '@/features/auth';
import { UserAvatar } from '@/features/profile/components';

import { useNavigationUser } from '../hooks';

export const UserMenu = () => {
  const user = useNavigationUser();
  const session = useAuthSession();

  const action = useAuthAction();

  if (!user) {
    return null;
  }

  const logout = async () => {
    const success = await action.run(() => session.logout());

    if (!success) {
      toast.error('Unable to sign out. Please try again.');
    }
  };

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
          <Link to={ACCOUNT_ROUTES.PROFILE}>
            <UserRound className="mr-2 size-4" />
            My Profile
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to={ACCOUNT_ROUTES.PREFERENCES}>
            <Settings className="mr-2 size-4" />
            Preferences
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to={ACCOUNT_ROUTES.SECURITY}>
            <ShieldCheck className="mr-2 size-4" />
            Account security
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem asChild>
          <Link to={ACCOUNT_ROUTES.MANAGE}>
            <Settings className="mr-2 size-4" />
            Account management
          </Link>
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link to="/">
            <Home className="mr-2 size-4" />
            StageGate home
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem
          disabled={action.pending}
          className="text-destructive"
          onSelect={(event) => {
            event.preventDefault();

            void logout();
          }}
        >
          <LogOut className="mr-2 size-4" />
          {action.pending ? 'Signing out...' : 'Sign out'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
