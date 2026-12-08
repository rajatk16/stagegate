import { useId } from 'react';

import { NavigationItem } from './NavigationItem';

import type { NavigationGroupDefinition } from '../types';

interface Props {
  group: NavigationGroupDefinition;
  collapsed?: boolean;
  onNavigate?: () => void;
}

export const NavigationGroup = ({ collapsed = false, group, onNavigate }: Props) => {
  const headingId = useId();

  return (
    <section aria-labelledby={headingId} className="space-y-2">
      <h2
        id={headingId}
        className={
          collapsed
            ? 'sr-only'
            : 'px-3 text-xs font-medium tracking-wider text-muted-foreground uppercase'
        }
      >
        {group.label}
      </h2>
      <ul className="space-y-1">
        {group.items.map((item) => (
          <li key={item.id}>
            <NavigationItem
              item={item}
              collapsed={collapsed}
              {...(onNavigate ? { onNavigate } : {})}
            />
          </li>
        ))}
      </ul>
    </section>
  );
};
