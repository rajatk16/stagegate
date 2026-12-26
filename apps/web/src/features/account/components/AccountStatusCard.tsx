import { UserStatus, type AccountLifecycleStatus } from '@stagegate/contracts';

import { Badge, Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui';

interface Props {
  account: AccountLifecycleStatus;
}

const STATUS_LABELS: Record<string, string> = {
  ACTIVE: 'Active',
  DEACTIVATED: 'Deactivated',
  SUSPENDED: 'Suspended',
  DELETION_PENDING: 'Deletion pending',
  DELETED: 'Deleted',
};

export const AccountStatusCard = (props: Props) => (
  <Card>
    <CardHeader>
      <CardTitle>Account status</CardTitle>
      <CardDescription>Current availability of your StageGate account.</CardDescription>
    </CardHeader>

    <CardContent className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <span className="text-sm font-medium">Status</span>
        <Badge variant={props.account.status === UserStatus.ACTIVE ? 'default' : 'outline'}>
          {STATUS_LABELS[props.account.status] ?? 'Unavailable'}
        </Badge>
      </div>
      {props.account.deactivatedAt && (
        <p className="text-sm text-muted-foreground">
          Deactivated on {new Date(props.account.deactivatedAt).toLocaleString()}
        </p>
      )}
    </CardContent>
  </Card>
);
