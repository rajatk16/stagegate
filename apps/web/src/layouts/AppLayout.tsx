import { paths } from '@/app/router/paths';
import { AuthenticatedHeader, appNavigation, WorkspaceShell } from '@/components/navigation';

export const AppLayout = () => (
  <>
    <AuthenticatedHeader context="organizer" />
    <WorkspaceShell
      title="Organization workspace"
      navigation={appNavigation}
      homePath={paths.app.root}
      alternatePortal={{
        label: 'Speaker portal',
        to: paths.speaker.root,
      }}
    />
  </>
);
