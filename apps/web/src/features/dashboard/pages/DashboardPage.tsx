import { CalendarDays, FileText, Users } from 'lucide-react';

import { PageContainer, PageHeader } from '@/components/common';
import { useNavigationUser } from '@/features/navigation';

const DASHBOARD_SECTIONS = [
  {
    title: 'Events',
    description: 'Manage your conferences and calls for proposals.',
    icon: CalendarDays,
  },
  {
    title: 'Proposals',
    description: 'Collect and review talk submissions.',
    icon: FileText,
  },
  {
    title: 'Team',
    description: 'Collaborate with organizers and reviewers.',
    icon: Users,
  },
];

export const DashboardPage = () => {
  const user = useNavigationUser();

  return (
    <PageContainer>
      <PageHeader
        title={user ? `Welcome, ${user.displayName}` : 'Dashboard'}
        description="Your StageGate organizer workspace."
      />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {DASHBOARD_SECTIONS.map((section) => (
          <section
            key={section.title}
            className="rounded-xl border bg-card p-6 text-card-foreground"
          >
            <section.icon className="mb-4 size-6 text-muted-foreground" aria-hidden="true" />
            <h2 className="font-semibold">{section.title}</h2>
            <p className="mt-2 text-sm text-muted-foreground">{section.description}</p>
            <p className="mt-4 text-xs font-medium text-muted-foreground">Coming soon</p>
          </section>
        ))}
      </div>
    </PageContainer>
  );
};
