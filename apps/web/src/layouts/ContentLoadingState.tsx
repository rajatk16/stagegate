import { PageContainer } from '@/components/common/PageContainer';
import { Skeleton } from '@/components/ui';

export const ContentLoadingState = () => (
  <PageContainer>
    <div role="status" aria-live="polite" aria-label="Loading page" className="space-y-6">
      <span className="sr-only">Loading page content.</span>
      <div className="space-y-6" aria-hidden="true">
        <div className="space-y-2">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-full max-w-sm" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <Skeleton key={index} className="h-28 rounded-lg" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-lg" />
      </div>
    </div>
  </PageContainer>
);
