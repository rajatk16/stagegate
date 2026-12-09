import { Outlet } from 'react-router';

import { useDocumentTitle } from '@/features/navigation/hooks/useDocumentTitle';
import { useRouteFocus } from '@/features/navigation/hooks/useRouteFocus';

export const RootLayout = () => {
  useDocumentTitle();
  useRouteFocus();

  return <Outlet />;
};
