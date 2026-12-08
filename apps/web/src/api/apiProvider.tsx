import { ApiClientContext } from './apiContext';
import { apiClient } from './client';

import type { StageGateApiClient } from '@stagegate/apiClient';
import type { PropsWithChildren } from 'react';

interface Props {
  client?: StageGateApiClient;
}

export const ApiProvider = ({ children, client = apiClient }: PropsWithChildren<Props>) => (
  <ApiClientContext.Provider value={client}>{children}</ApiClientContext.Provider>
);
