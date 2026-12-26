import { useQuery, type QueryKey } from '@tanstack/react-query';

import { useAuth, useAuthSession } from '@/features/auth';

import {
  assertAccountOperationCurrent,
  captureAccountOperationSession,
  getAccountOperationToken,
} from '../utils';

type AccountQueryLoader<T> = (token: string) => Promise<T>;

interface SnapshotOptions<T> {
  enabled?: boolean;
  key: (uid: string, generation: number) => QueryKey;
  load: AccountQueryLoader<T>;
  poll?: boolean;
}

export const useAccountSnapshot = <T>({
  enabled = true,
  key,
  load,
  poll = false,
}: SnapshotOptions<T>) => {
  const { state, identity } = useAuth();
  const session = useAuthSession();

  const uid = identity?.uid ?? 'unavailable';

  const generation = session.getGeneration();

  const eligible = state.status === 'AUTHENTICATED' || state.status === 'BLOCKED';

  return useQuery({
    queryKey: key(uid, generation),
    enabled: enabled && eligible && Boolean(identity?.emailVerified),
    queryFn: async () => {
      const operation = captureAccountOperationSession(session);

      if (operation.uid !== uid || operation.generation !== generation) {
        throw new Error('Account query session changed.');
      }

      const token = await getAccountOperationToken(operation, session, false);

      const result = await load(token);

      assertAccountOperationCurrent(operation, session);

      return result;
    },
    staleTime: 15_000,
    gcTime: 60_000,
    retry: false,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    refetchInterval: poll ? (query) => (query.state.status === 'error' ? false : 10_000) : false,
    refetchIntervalInBackground: false,
  });
};
