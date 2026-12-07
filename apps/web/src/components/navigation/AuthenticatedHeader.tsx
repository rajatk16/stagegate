import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';

import { AUTH_ROUTES, LogoutButton, AuthenticatedUserSummary } from '@/features/auth';

import { StageGateLogo } from '../branding';
import { Button } from '../ui/Button';

interface Props {
  context: 'organizer' | 'speaker';
}

export const AuthenticatedHeader = ({ context }: Props) => {
  const isSpeaker = context === 'speaker';

  const homePath = isSpeaker ? AUTH_ROUTES.SPEAKER : AUTH_ROUTES.APP;

  return (
    <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-4">
          <StageGateLogo to={homePath} />

          <div className="hidden h-6 w-px bg-border md:block" aria-hidden="true" />

          <span className="hidden truncate text-sm text-muted-foreground md:inline">
            {isSpeaker ? 'Speaker portal' : 'Organizer workspace'}
          </span>
        </div>
        <div className="flex min-w-0 items-center gap-2 sm:gap-4">
          <AuthenticatedUserSummary />

          <div className="h-6 w-px bg-border" aria-hidden="true" />

          <Button asChild variant="ghost" size="icon">
            <Link to={AUTH_ROUTES.SECURITY} aria-label="Account security" title="Account security">
              <ShieldCheck className="size-4" aria-hidden="true" />
            </Link>
          </Button>

          <LogoutButton className="hidden sm:inline-flex" />

          <LogoutButton showLabel={false} className="sm:hidden" />
        </div>
      </div>
    </header>
  );
};
