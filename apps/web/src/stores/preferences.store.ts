import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

export type Theme = 'system' | 'light' | 'dark';
interface PreferencesState {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  sidebarCollapsed: boolean;
  setSidebarCollapsed: (collapsed: boolean) => void;
  toggleSidebar: () => void;
  resetLayout: () => void;
}

export const usePreferencesStore = create<PreferencesState>()(
  persist(
    (set) => ({
      sidebarCollapsed: false,
      setSidebarCollapsed: (collapsed) => {
        set({
          sidebarCollapsed: collapsed,
        });
      },
      toggleSidebar: () => {
        set((state) => ({
          sidebarCollapsed: !state.sidebarCollapsed,
        }));
      },
      theme: 'system',
      setTheme: (theme) => {
        set({
          theme,
        });
      },
      resetLayout: () => {
        set({
          sidebarCollapsed: false,
        });
      },
    }),
    {
      name: 'stagegate-layout-preferences',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        theme: state.theme,
        sidebarCollapsed: state.sidebarCollapsed,
      }),
      merge: (persistedState, currentState) => {
        const persisted = persistedState as Partial<PreferencesState> | undefined;
        return {
          ...currentState,
          sidebarCollapsed:
            typeof persisted?.sidebarCollapsed === 'boolean'
              ? persisted.sidebarCollapsed
              : currentState.sidebarCollapsed,
          theme: typeof persisted?.theme === 'string' ? persisted.theme : currentState.theme,
        };
      },
    },
  ),
);

export const useSidebarCollapsed = () => usePreferencesStore((state) => state.sidebarCollapsed);

export const useToggleSidebar = () => usePreferencesStore((state) => state.toggleSidebar);

export const useTheme = () => {
  const theme = usePreferencesStore((state) => state.theme);
  const setTheme = usePreferencesStore((state) => state.setTheme);

  return { theme, setTheme };
};
