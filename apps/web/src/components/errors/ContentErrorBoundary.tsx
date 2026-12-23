import { AlertTriangle, ArrowLeft, RefreshCw } from 'lucide-react';
import { isRouteErrorResponse, Link, useRevalidator, useRouteError } from 'react-router';

import { PageContainer } from '../common';
import { Button } from '../ui';

interface Props {
  homePath?: string;
}

const resolveErrorMessage = (error: unknown): string => {
  if (isRouteErrorResponse(error)) {
    switch (error.status) {
      case 403:
        return 'You do not have access to this page.';
      case 404:
        return 'The requested page could not be found.';
      case 503:
        return 'This service is temporarily unavailable.';
    }
  }

  return 'Something went wrong while loading this page.';
};

const ContentErrorBoundary = ({ homePath = '/app' }: Props) => {
  const error = useRouteError();

  const revalidator = useRevalidator();

  const isRetrying = revalidator.state === 'loading';

  return (
    <PageContainer size="narrow">
      <section
        role="alert"
        className="flex min-h-80 flex-col items-center justify-center gap-5 text-center"
      >
        <div className="flex size-14 items-center justify-center rounded-full bg-destructive/10">
          <AlertTriangle className="size-7 text-destructive" aria-hidden="true" />
        </div>
        <div className="space-y-2">
          <h1 className="text-xl font-semibold">Unable to load page</h1>
          <p className="max-w-md text-sm text-muted-foreground">{resolveErrorMessage(error)}</p>
        </div>
        <div className="flex flex-wrap justify-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void revalidator.revalidate();
            }}
            disabled={isRetrying}
          >
            <RefreshCw className="mr-2 size-4" aria-hidden="true" />
            {isRetrying ? 'Retrying...' : 'Retry data'}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              window.location.reload();
            }}
          >
            Reload page
          </Button>
          <Button asChild>
            <Link to={homePath}>
              <ArrowLeft className="mr-2 size-4" aria-hidden="true" />
              Dashboard
            </Link>
          </Button>
        </div>
      </section>
    </PageContainer>
  );
};

export const OrganizerContentErrorBoundary = () => <ContentErrorBoundary homePath="/app" />;

export const SpeakerContentErrorBoundary = () => <ContentErrorBoundary homePath="/speaker" />;
