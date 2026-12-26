import { useRef, useState } from 'react';

import { normalizeAuthError, useAuthSession } from '@/features/auth';

import { assertAccountOperationCurrent, captureAccountOperationSession } from '../utils';

import type { AccountOperationSession } from '../types';

type SensitiveOperation = (operation: AccountOperationSession) => Promise<void>;

interface PendingOperation {
  operation: AccountOperationSession;
  execute: SensitiveOperation;
}

export const useSensitiveAccountAction = () => {
  const session = useAuthSession();

  const operationRef = useRef<PendingOperation | null>(null);
  const executing = useRef(false);

  const [open, setOpen] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const close = () => {
    if (executing.current) {
      return;
    }

    operationRef.current = null;

    setOpen(false);
  };

  const begin = (execute: SensitiveOperation): boolean => {
    if (executing.current || operationRef.current) {
      return false;
    }

    setError(null);

    try {
      operationRef.current = {
        operation: captureAccountOperationSession(session),
        execute,
      };
      setOpen(true);
      return true;
    } catch (cause) {
      setError(normalizeAuthError(cause).message);
      return false;
    }
  };

  const assertCurrent = () => {
    const current = operationRef.current;

    if (!current) {
      throw new Error('No account operation is pending.');
    }

    assertAccountOperationCurrent(current.operation, session);
  };

  const confirm = async (): Promise<void> => {
    const current = operationRef.current;

    if (!current || executing.current) {
      return;
    }

    executing.current = true;
    setPending(true);

    try {
      assertAccountOperationCurrent(current.operation, session);

      await current.execute(current.operation);
    } catch (cause) {
      setError(normalizeAuthError(cause).message);
    } finally {
      executing.current = false;
      operationRef.current = null;

      setPending(false);
      setOpen(false);
    }
  };

  return {
    open,
    assertCurrent,
    confirm,
    pending,
    error,
    close,
    begin,
    busy: open || pending,
  };
};
