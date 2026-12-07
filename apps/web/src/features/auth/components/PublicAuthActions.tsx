import { Link } from 'react-router';

import { Button } from '@/components/ui';
import { cn } from '@/lib/utils';

import { useAuth } from '../hooks';
import { AUTH_ROUTES } from '../lib';

interface Props {
  className?: string;
  onNavigate?: () => void;
}

export const PublicAuthActions = ({ className, onNavigate }: Props) => {
  const { state, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div
        role="status"
        aria-label="Loading authentication session"
        className={cn('h-9 w-28 animate-pulse rounded-md bg-muted', className)}
      />
    );
  }

  if (state.status === 'AUTHENTICATED') {
    return (
      <div className={className}>
        <Button asChild>
          <Link to={AUTH_ROUTES.APP} onClick={onNavigate}>
            Open StageGate
          </Link>
        </Button>
      </div>
    );
  }

  if (state.status === 'EMAIL_UNVERIFIED') {
    return (
      <div className={className}>
        <Button asChild>
          <Link to={AUTH_ROUTES.VERIFY_EMAIL} onClick={onNavigate}>
            Verify Email
          </Link>
        </Button>
      </div>
    );
  }

  if (state.status === 'BLOCKED' || state.status === 'ERROR') {
    return (
      <div className={className}>
        <Button asChild variant="outline">
          <Link to={AUTH_ROUTES.STATUS} onClick={onNavigate}>
            Account status
          </Link>
        </Button>
      </div>
    );
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Button asChild variant="ghost">
        <Link to={AUTH_ROUTES.LOGIN} onClick={onNavigate}>
          Sign in
        </Link>
      </Button>

      <Button asChild>
        <Link to={AUTH_ROUTES.REGISTER} onClick={onNavigate}>
          Get Started
        </Link>
      </Button>
    </div>
  );
};
