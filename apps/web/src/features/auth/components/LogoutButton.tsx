import { LoaderCircle, LogOut } from 'lucide-react';
import { toast } from 'sonner';

import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';

import { useAuthAction, useAuthSession } from '../hooks';
import { normalizeAuthError } from '../lib';

interface Props {
  className?: string;
  showLabel?: boolean;
}

export const LogoutButton = ({ className, showLabel = true }: Props) => {
  const session = useAuthSession();

  const action = useAuthAction();

  const handleLogout = async () => {
    await action.run(async () => {
      try {
        await session.logout();
      } catch (error) {
        toast.error(normalizeAuthError(error).message);
        throw error;
      }
    });
  };

  return (
    <Button
      type="button"
      variant="ghost"
      size={showLabel ? 'default' : 'icon'}
      className={cn(className)}
      disabled={action.pending}
      aria-label="Sign out"
      aria-busy={action.pending}
      onClick={() => void handleLogout()}
    >
      {action.pending ? (
        <LoaderCircle className="size-4 animate-spin" aria-hidden="true" />
      ) : (
        <LogOut className="size-4" aria-hidden="true" />
      )}
      {showLabel && <span>{action.pending ? 'Signing out...' : 'Sign out'}</span>}
    </Button>
  );
};
