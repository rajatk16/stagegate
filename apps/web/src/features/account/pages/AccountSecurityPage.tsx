import {
  ChangeEmailCard,
  ChangePasswordCard,
  ConnectedProvidersCard,
  SessionsCard,
} from '../components';

export const AccountSecurityPage = () => (
  <section className="space-y-6">
    <header className="space-y-1">
      <h2 className="text-xl font-semibold">Security</h2>
      <p className="text-sm text-muted-foreground">
        Manage your email, password, sign-in methods and authenticated sessions.
      </p>
    </header>
    <ChangeEmailCard />
    <ChangePasswordCard />
    <ConnectedProvidersCard />
    <SessionsCard />
  </section>
);
