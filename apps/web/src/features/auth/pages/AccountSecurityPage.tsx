import { PageContainer, PageHeader } from '@/components/common';
import { AccountDangerZone, ChangeEmailCard, ChangePasswordCard } from '@/features/account';

import { AccountSecurityActions } from '../components';

export const AccountSecurityPage = () => (
  <PageContainer>
    <PageHeader
      title="Account security"
      description="Manage your sign-in methods, sessions and account."
    />
    <div className="space-y-6">
      <ChangeEmailCard />
      <ChangePasswordCard />
      <AccountSecurityActions />
      <AccountDangerZone />
    </div>
  </PageContainer>
);
