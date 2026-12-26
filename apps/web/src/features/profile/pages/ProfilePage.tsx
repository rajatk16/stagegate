import { useState } from 'react';

import { PageContainer, PageHeader } from '@/components/common';
import { Button, Card, CardContent, CardHeader, CardTitle, Skeleton } from '@/components/ui';

import { AvatarEditor, ProfileForm, UnsavedChangesDialog } from '../components';
import { useUnsavedChanges, useUserProfile } from '../hooks';

export const ProfilePage = () => {
  const query = useUserProfile();

  const [profileDirty, setProfileDirty] = useState(false);
  const [avatarDirty, setAvatarDirty] = useState(false);
  const [profilePending, setProfilePending] = useState(false);
  const [avatarPending, setAvatartPending] = useState(false);

  const blocker = useUnsavedChanges(profileDirty || avatarDirty || profilePending || avatarPending);

  if (query.isPending) {
    return (
      <div className="max-w-3xl space-y-4">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!query.data) {
    return (
      <div className="space-y-4" role="alert">
        <p>Your profile could not be loaded.</p>
        <Button
          onClick={() => {
            void query.refetch();
          }}
        >
          Try again.
        </Button>
      </div>
    );
  }

  const profile = query.data;

  return (
    <PageContainer>
      <PageHeader
        title="Profile"
        description="Manage your personal information and profile picture."
      />
      <Card className="mb-4">
        <CardHeader>
          <CardTitle>Profile Picture</CardTitle>
        </CardHeader>
        <CardContent>
          <AvatarEditor
            profile={profile}
            disabled={profilePending || profileDirty}
            onDirtyChange={setAvatarDirty}
            onPendingChange={setAvatartPending}
          />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Personal Information</CardTitle>
        </CardHeader>
        <CardContent>
          <ProfileForm
            profile={profile}
            disabled={avatarPending || avatarDirty}
            onDirtyChange={setProfileDirty}
            onPendingChange={setProfilePending}
          />
        </CardContent>
      </Card>

      <UnsavedChangesDialog blocker={blocker} />
    </PageContainer>
  );
};
