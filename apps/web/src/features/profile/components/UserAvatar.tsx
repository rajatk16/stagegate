import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';

import { isManagedUserAvatarUrl } from '@stagegate/contracts';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui';

import { userSettingsApi } from '../api';
import { userSettingsQueryKeys } from '../constants';

interface Props {
  userId: string;
  displayName: string;
  avatarUrl: string | null;
  className?: string;
}

const getInitials = (displayName: string): string =>
  displayName
    .trim()
    .split(/\s+/u)
    .slice(0, 2)
    .map((part) => Array.from(part)[0] ?? '')
    .join('')
    .toUpperCase() || 'U';

export const UserAvatar = (props: Props) => {
  const managed = Boolean(props.avatarUrl && isManagedUserAvatarUrl(props.avatarUrl));

  const query = useQuery({
    queryKey: userSettingsQueryKeys.avatar(props.userId, props.avatarUrl ?? ''),
    // eslint-disable-next-line @typescript-eslint/no-non-null-assertion
    queryFn: ({ signal }) => userSettingsApi.getAvatar(props.avatarUrl!, signal),
    enabled: managed,
    staleTime: 5 * 60_000,
    gcTime: 60_000,
    retry: false,
  });

  const [objectUrl, setObjectUrl] = useState<string | undefined>();

  useEffect(() => {
    if (!managed || !query.data) {
      setObjectUrl(undefined);
      return;
    }

    const url = URL.createObjectURL(query.data);

    setObjectUrl(url);

    return () => {
      URL.revokeObjectURL(url);
    };
  }, [managed, query.data]);

  const externalUrl = props.avatarUrl?.startsWith('https://') ? props.avatarUrl : undefined;

  return (
    <Avatar className={props.className}>
      <AvatarImage
        src={managed ? objectUrl : externalUrl}
        alt={props.displayName}
        referrerPolicy="no-referrer"
      />
      <AvatarFallback>{getInitials(props.displayName)}</AvatarFallback>
    </Avatar>
  );
};
