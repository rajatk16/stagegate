import { useEffect, useRef } from 'react';
import { useLocation, useNavigation } from 'react-router';

export const useRouteFocus = (contentId = 'main-content'): void => {
  const { pathname } = useLocation();
  const navigation = useNavigation();

  const previousPathname = useRef(pathname);

  useEffect(() => {
    if (navigation.state !== 'idle') {
      return;
    }

    if (previousPathname.current === pathname) {
      return;
    }

    const frame = window.requestAnimationFrame(() => {
      const content = document.getElementById(contentId);

      if (!content) {
        return;
      }

      content.focus({
        preventScroll: true,
      });

      previousPathname.current = pathname;
    });

    return () => {
      window.cancelAnimationFrame(frame);
    };
  }, [contentId, navigation.state, pathname]);
};
