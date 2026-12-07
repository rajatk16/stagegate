import { forwardRef, useId, type ComponentPropsWithRef } from 'react';

import { Input, Label } from '@/components/ui';

interface AuthFieldProps extends ComponentPropsWithRef<'input'> {
  label: string;
  error?: string | undefined;
}

export const AuthField = forwardRef<HTMLInputElement, AuthFieldProps>(function AuthField(
  { label, error, id, ...props },
  ref,
) {
  const generatedId = useId();

  const fieldId = id ?? generatedId;

  const errorId = `${fieldId}-error`;

  return (
    <div className="space-y-2">
      <Label htmlFor={fieldId}>{label}</Label>

      <Input
        {...props}
        ref={ref}
        id={fieldId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />
      {error && (
        <p id={errorId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
});
