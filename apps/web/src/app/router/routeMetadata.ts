import type { UIMatch } from 'react-router';

export interface BreadcrumbDefinition {
  readonly label: string;
  readonly href?: string;
}

export interface RouteMetadata {
  readonly title?: string;
  readonly breadcrumb?: string | false | ((match: UIMatch) => BreadcrumbDefinition | null);
}

export const defineRouteMetadata = (metadata: RouteMetadata): RouteMetadata => metadata;

export const getRouteMetadata = (handle: unknown): RouteMetadata | undefined => {
  if (typeof handle !== 'object' || handle === null) {
    return undefined;
  }

  return handle as RouteMetadata;
};
