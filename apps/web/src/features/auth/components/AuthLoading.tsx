import { LoaderCircle } from 'lucide-react';

export const AuthLoading = ({
  message = 'Preparing your StageGate session...',
}: {
  message?: string;
}) => (
  <div
    className="flex min-h-[50vh] flex-col items-center justify-center gap-4"
    role="status"
    aria-live="polite"
  >
    <LoaderCircle className="size-8 animate-spin text-primary" aria-hidden="true" />
    <p className="text-sm text-muted-foreground">{message}</p>
  </div>
);
