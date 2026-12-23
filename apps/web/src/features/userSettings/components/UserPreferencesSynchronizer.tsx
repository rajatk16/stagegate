import { useEffect } from 'react';

import { useTheme } from '@/stores/preferences.store';

import { useUserPreferences } from '../hooks';

export const UserPreferencesSynchronizer = () => {
  const { data } = useUserPreferences();
  const { setTheme } = useTheme();

  useEffect(() => {
    if (data) {
      setTheme(data.theme);
    }
  }, [data, setTheme]);

  return null;
};
