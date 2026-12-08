import { FileText, LayoutDashboard, ShieldCheck } from 'lucide-react';

import { paths } from '@/app/router/paths';

import type { NavigationGroupDefinition, Workspace } from '../types';

const ACCOUNT_NAVIGATION: NavigationGroupDefinition = {
  id: 'account',
  label: 'Account',

  items: [
    {
      id: 'security',
      label: 'Security',
      href: paths.app.security,
      icon: ShieldCheck,
      match: 'prefix',
    },
  ],
};

const ORGANIZER_NAVIGATION: readonly NavigationGroupDefinition[] = [
  {
    id: 'workspace',
    label: 'Workspace',

    items: [
      {
        id: 'organizer-dashboard',
        label: 'Dashboard',
        href: paths.app.root,
        icon: LayoutDashboard,
        match: 'exact',
      },
    ],
  },

  ACCOUNT_NAVIGATION,
];

const SPEAKER_NAVIGATION: readonly NavigationGroupDefinition[] = [
  {
    id: 'workspace',
    label: 'Workspace',

    items: [
      {
        id: 'speaker-dashboard',
        label: 'Dashboard',
        href: paths.speaker.root,
        icon: LayoutDashboard,
        match: 'exact',
      },

      {
        id: 'speaker-proposals',
        label: 'My proposals',
        href: paths.speaker.proposals,
        icon: FileText,
        match: 'prefix',
      },
    ],
  },

  ACCOUNT_NAVIGATION,
];

const WORKSPACE_NAVIGATION: Record<Workspace, readonly NavigationGroupDefinition[]> = {
  organizer: ORGANIZER_NAVIGATION,
  speaker: SPEAKER_NAVIGATION,
};

export const getWorkspaceNavigation = (
  workspace: Workspace,
): readonly NavigationGroupDefinition[] => WORKSPACE_NAVIGATION[workspace];
