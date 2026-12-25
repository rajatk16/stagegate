import { ShieldCheck } from 'lucide-react';
import { Link } from 'react-router';

import { paths } from '@/app/router/paths';
import { Button } from '@/components/ui';
import { LogoutButton, useAuth } from '@/features/auth';

export const AccountDeletionAcceptedPage = () => {
  const { identity } = useAuth();

  return (
    <section className="mx-auto w-full max-w-md space-y-6 text-center">
      <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-muted">
        <ShieldCheck className="size-8" />
      </div>
      <div className="space-y-2">
        <h1 className="text-2xl font-semibold">Account deletion</h1>
        <p className="text-sm text-muted-foreground">
          If your deletion request has been accepted, your account is no longer accessible and
          permanent deletion will continue in the background.
        </p>
        <p className="text-sm text-muted-foreground">
          You do not need to remain on this page for deletion to continue.
        </p>
      </div>
      {identity && <LogoutButton className="w-full" />}
      <Button asChild className="w-full">
        <Link to={paths.home}>Return to StageGate</Link>
      </Button>
    </section>
  );
};
