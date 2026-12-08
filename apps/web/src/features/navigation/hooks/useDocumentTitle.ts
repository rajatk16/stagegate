import { useEffect } from 'react';
import { useMatches } from 'react-router';

import { resolveRouteTitle } from '../lib';

export const useDocumentTitle = (): void => {
  const matches = useMatches();

  const title = resolveRouteTitle(matches);

  useEffect(() => {
    document.title = title === 'StageGate' ? title : `${title} : StageGate`;
  }, [title]);
};
