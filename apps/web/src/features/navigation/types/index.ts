import type { LucideIcon } from 'lucide-react';

export type Workspace = 'organizer' | 'speaker';

export type NavigationMatch = 'exact' | 'prefix';

export interface NavigationItemDefinition {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly icon: LucideIcon;
  readonly match: NavigationMatch;
}

export interface NavigationGroupDefinition {
  readonly id: string;
  readonly label: string;
  readonly items: readonly NavigationItemDefinition[];
}

export interface WorkspaceDefinition {
  readonly id: Workspace;
  readonly label: string;
  readonly description: string;
  readonly rootPath: string;
  readonly icon: LucideIcon;
  readonly navigation: readonly NavigationGroupDefinition[];
}
