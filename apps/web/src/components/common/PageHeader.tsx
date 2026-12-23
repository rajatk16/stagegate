import type { PropsWithChildren, ReactNode } from 'react';

interface Props {
  title: string;
  description?: string;
  actions?: ReactNode;
}

export const PageHeader = (props: PropsWithChildren<Props>) => (
  <header className="mb-6 space-y-4">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0 space-y-1">
        <h1 className="text-2xl font-semibold tracking-tight wrap-break-word sm:text-3xl">
          {props.title}
        </h1>
        {props.description && <p className="text-sm text-muted-foreground">{props.description}</p>}
      </div>

      {props.actions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">{props.actions}</div>
      )}
    </div>
    {props.children}
  </header>
);
