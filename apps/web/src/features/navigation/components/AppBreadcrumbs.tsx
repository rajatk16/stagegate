import { ChevronRight } from 'lucide-react';
import { Fragment } from 'react/jsx-runtime';
import { Link } from 'react-router';

import { useRouteBreadcrumbs } from '../hooks';

export const AppBreadCrumbs = () => {
  const breadcrumbs = useRouteBreadcrumbs();

  if (!breadcrumbs.length) {
    return null;
  }

  const current = breadcrumbs[breadcrumbs.length - 1];

  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="hidden min-w-0 items-center gap-2 text-sm sm:flex">
        {breadcrumbs.map((breadcrumb, index) => {
          const isLast = index === breadcrumbs.length - 1;
          const next = breadcrumbs[index + 1];

          const sameDestination = next?.href === breadcrumb.href;

          return (
            <Fragment key={breadcrumb.id}>
              {index > 0 && (
                <li aria-hidden="true" className="shink-0 text-muted-foreground">
                  <ChevronRight className="size-2.5" />
                </li>
              )}

              <li className="min-w-0 truncate">
                {isLast ? (
                  <span aria-current="page" className="font-medium text-foreground">
                    {breadcrumb.label}
                  </span>
                ) : sameDestination ? (
                  <span className="text-muted-foreground">{breadcrumb.label}</span>
                ) : (
                  <Link
                    to={breadcrumb.href}
                    className="text-muted-foreground hover:text-foreground hover:underline"
                  >
                    {breadcrumb.label}
                  </Link>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>

      <span aria-current="page" className="block truncate text-sm font-medium sm:hidden">
        {current?.label}
      </span>
    </nav>
  );
};
