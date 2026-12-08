import { FileText } from 'lucide-react';

import { PageContainer, PageHeader } from '@/components/common';

export const SpeakerProposalsPage = () => (
  <PageContainer>
    <PageHeader title="My proposals" description="Manage your talk submissions." />
    <section className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed bg-card p-8 text-center">
      <FileText className="mb-4 size-10 text-muted-foreground" aria-hidden="true" />
      <h2 className="text-lg font-semibold">Proposal management is coming soon</h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        You will be able to submit talks, manage proposals and track their review status here.
      </p>
    </section>
  </PageContainer>
);
