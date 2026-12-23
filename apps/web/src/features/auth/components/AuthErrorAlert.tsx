import { AlertCircle } from 'lucide-react';

import { Alert, AlertDescription } from '@/components/ui';

export const AuthErrorAlert = ({ message }: { message?: string | null }) => {
  if (!message) return null;

  return (
    <Alert variant="destructive" role="alert">
      <AlertCircle className="size-4" />
      <AlertDescription>{message}</AlertDescription>
    </Alert>
  );
};
