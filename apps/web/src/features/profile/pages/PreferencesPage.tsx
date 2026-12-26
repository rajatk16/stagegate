import { PageContainer, PageHeader } from '@/components/common';
import { Button, Skeleton } from '@/components/ui';

import { PreferencesForm } from '../components';
import { useUserPreferences } from '../hooks';

export const PreferencesPage = () => {
  const query = useUserPreferences();

  if (query.isPending) {
    return (
      <div className="max-w-3xl space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-40 w-full" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!query.data) {
    return (
      <div role="alert" className="space-y-4">
        <p>Your preferences could not be loaded.</p>
        <Button onClick={() => void query.refetch()}>Try again</Button>
      </div>
    );
  }

  return (
    <PageContainer>
      <PageHeader title="Preferences" description="Personalize your StageGate experience." />
      <PreferencesForm key={query.data.userId} preferences={query.data} />
    </PageContainer>
  );
};
