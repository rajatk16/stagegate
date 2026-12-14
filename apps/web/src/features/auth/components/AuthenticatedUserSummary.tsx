import { UserAvatar } from '@/features/userSettings';

import { useAuth } from '../hooks';

export const AuthenticatedUserSummary = () => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return null;
  }

  const displayName = user.displayName || 'StageGate user';

  return (
    <div className="flex min-w-0 items-center gap-3">
      <UserAvatar
        userId={user.userId}
        displayName={user.displayName}
        avatarUrl={user.avatarUrl}
        className="size-9 shrink-0"
      />

      <div className="hidden min-w-0 sm:block">
        <p className="max-w-48 truncate text-sm font-medium">{displayName}</p>

        <p className="max-w-48 truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
    </div>
  );
};
