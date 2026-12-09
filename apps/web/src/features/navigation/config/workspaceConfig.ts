import { CalendarDays, MicVocal } from 'lucide-react';

import { paths } from '@/app/router/paths';

import type { Workspace } from '../types';

const WORKSPACE_CONFIG = {
  organizer: {
    id: 'organizer',
    label: 'Organizer',
    description: 'Manage events and review proposals',
    rootPath: paths.app.root,
    icon: CalendarDays,
  },

  speaker: {
    id: 'speaker',
    label: 'Speaker',
    description: 'Manage your talk proposals',
    rootPath: paths.speaker.root,
    icon: MicVocal,
  },
};

export const getWorkspaceConfig = (workspace: Workspace) => WORKSPACE_CONFIG[workspace];

export const getAlternativeWorkspace = (workspace: Workspace): Workspace =>
  workspace === 'organizer' ? 'speaker' : 'organizer';
