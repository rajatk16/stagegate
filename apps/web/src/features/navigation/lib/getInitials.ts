export function getInitials(displayName: string | null | undefined): string {
  const words = displayName?.trim().split(/\s+/u).filter(Boolean);

  if (!words?.length) {
    return 'SG';
  }

  const first = Array.from(words[0] ?? '')[0] ?? '';

  if (words.length === 1) {
    return first.toLocaleUpperCase();
  }

  const lastWord = words[words.length - 1] ?? '';

  const last = Array.from(lastWord)[0] ?? '';

  return `${first}${last}`.toLocaleUpperCase();
}
