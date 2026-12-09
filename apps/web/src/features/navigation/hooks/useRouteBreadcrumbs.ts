import { useMemo } from 'react';
import { useMatches } from 'react-router';

import { buildRouteBreadcrumbs } from '../lib';

export const useRouteBreadcrumbs = () => {
  const matches = useMatches();

  return useMemo(() => buildRouteBreadcrumbs(matches), [matches]);
};
