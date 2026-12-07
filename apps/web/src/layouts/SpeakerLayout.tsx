import { paths } from '@/app/router/paths';
import { AuthenticatedHeader, speakerNavigation, WorkspaceShell } from '@/components/navigation';

export const SpeakerLayout = () => (
  <>
    <AuthenticatedHeader context="speaker" />
    <WorkspaceShell
      title="Speaker workspace"
      navigation={speakerNavigation}
      homePath={paths.app.root}
      alternatePortal={{
        label: 'Organization portal',
        to: paths.app.root,
      }}
    />
  </>
);
