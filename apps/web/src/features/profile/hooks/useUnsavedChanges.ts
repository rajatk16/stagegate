import { useCallback } from 'react';
import { useBeforeUnload, useBlocker } from 'react-router';

export const useUnsavedChanges = (isDirty: boolean) => {
  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty &&
      (currentLocation.pathname !== nextLocation.pathname ||
        currentLocation.search !== nextLocation.search),
  );

  useBeforeUnload(
    useCallback(
      (event) => {
        if (!isDirty) return;

        event.preventDefault();
      },
      [isDirty],
    ),
  );

  return blocker;
};
