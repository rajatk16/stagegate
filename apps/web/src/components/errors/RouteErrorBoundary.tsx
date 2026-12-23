import { AlertTriangle } from 'lucide-react';
import { isRouteErrorResponse, Link, useRouteError } from 'react-router';

import { StageGateLogo } from '../branding';
import { Button } from '../ui/Button';

export const RouteErrorBoundary = () => {
  const error = useRouteError();

  const status = isRouteErrorResponse(error) ? error.status : 500;

  const title =
    status === 404
      ? 'Page not found'
      : status === 403
        ? 'Access Denied'
        : 'Unable to load this page.';

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-background px-4 text-center text-foreground">
      <StageGateLogo />
      <AlertTriangle className="size-10 text-muted-foreground" aria-hidden="true" />
      <div role="alert" className="space-y-2">
        <p className="text-sm text-muted-foreground">Error {status}</p>
        <h1 className="text-2xl font-semibold">{title}</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          Please return to StageGate or reload the application to try again.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        <Button
          variant="outline"
          onClick={() => {
            window.location.reload();
          }}
        >
          Reload application
        </Button>
        <Button asChild>
          <Link to="/">Return home</Link>
        </Button>
      </div>
    </main>
  );
};
