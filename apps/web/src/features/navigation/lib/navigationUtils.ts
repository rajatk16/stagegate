import type { NavigationMatch } from '../types';

const normalizePathname = (pathname: string): string => {
  if (pathname === '/') {
    return pathname;
  }
  return pathname.replace(/\/+$/, '') || '/';
};

export const isNavigationItemActive = (
  pathname: string,
  href: string,
  match: NavigationMatch = 'exact',
): boolean => {
  const currentPath = normalizePathname(pathname);
  const targetPath = normalizePathname(href);

  if (currentPath === targetPath) {
    return true;
  }

  if (match === 'exact' || targetPath === '/') {
    return false;
  }

  return currentPath.startsWith(`${targetPath}/`);
};
