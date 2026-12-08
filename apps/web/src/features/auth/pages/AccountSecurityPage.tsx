import { AccountSecurityActions } from '../components';

export const AccountSecurityPage = () => (
  <section className="mx-auto w-full max-w-3xl space-y-6">
    <div className="space-y-1">
      <h1 className="text-2xl font-semibold tracking-tight">Account security</h1>

      <p className="text-sm text-muted-foreground">
        Manage your sign-in methods and active authentication sessions.
      </p>
    </div>

    <AccountSecurityActions />
  </section>
);
