import { getRouteMetadata } from '@/app/router/routeMetadata';

import type { UIMatch } from 'react-router';

export interface RouteBreadcrumb {
  readonly id: string;
  readonly label: string;
  readonly href: string;
}

export const buildRouteBreadcrumbs = (matches: readonly UIMatch[]): RouteBreadcrumb[] => {
  const breadcrumbs: RouteBreadcrumb[] = [];

  for (const match of matches) {
    const metadata = getRouteMetadata(match.handle);

    const definition = metadata?.breadcrumb;

    if (!definition) {
      continue;
    }

    const breadcrumb =
      typeof definition === 'function'
        ? definition(match)
        : {
            label: definition,
          };

    if (!breadcrumb?.label) {
      continue;
    }

    const href = 'href' in breadcrumb ? (breadcrumb.href ?? match.pathname) : match.pathname;

    breadcrumbs.push({
      id: match.id,
      label: breadcrumb.label,
      href,
    });
  }

  return breadcrumbs;
};

export const resolveRouteTitle = (matches: readonly UIMatch[]): string => {
  for (let index = matches.length - 1; index >= 0; index -= 1) {
    const metadata = getRouteMetadata(matches[index]?.handle);

    if (metadata?.title) {
      return metadata.title;
    }
  }

  return 'StageGate';
};
