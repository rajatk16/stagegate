import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui';

import { useAuth } from '../hooks';

const getInitials = (displayName: string, email: string): string => {
  const name = displayName.trim();

  if (!name) {
    return (Array.from(email.trim())[0] ?? 'U').toUpperCase();
  }

  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => Array.from(part)[0] ?? '')
    .join('')
    .toUpperCase();
};

export const AuthenticatedUserSummary = () => {
  const { user, isAuthenticated } = useAuth();

  if (!isAuthenticated || !user) {
    return null;
  }

  const displayName = user.displayName || 'StageGate user';

  return (
    <div className="flex min-w-0 items-center gap-3">
      <Avatar className="size-9 shrink-0">
        {user.avatarUrl && (
          <AvatarImage src={user.avatarUrl} alt={displayName} referrerPolicy="no-referrer" />
        )}
        <AvatarFallback>{getInitials(user.displayName, user.email)}</AvatarFallback>
      </Avatar>

      <div className="hidden min-w-0 sm:block">
        <p className="max-w-48 truncate text-sm font-medium">{displayName}</p>

        <p className="max-w-48 truncate text-xs text-muted-foreground">{user.email}</p>
      </div>
    </div>
  );
};
