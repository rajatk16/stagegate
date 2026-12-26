import { Settings, ShieldCheck, SlidersHorizontal, UserRound } from 'lucide-react';
import { NavLink, Outlet } from 'react-router';

import { ACCOUNT_ROUTES } from '../lib';

const accountNavigation = [
  {
    label: 'Profile',
    to: ACCOUNT_ROUTES.PROFILE,
    icon: UserRound,
  },
  {
    label: 'Preferences',
    to: ACCOUNT_ROUTES.PREFERENCES,
    icon: SlidersHorizontal,
  },
  {
    label: 'Security',
    to: ACCOUNT_ROUTES.SECURITY,
    icon: ShieldCheck,
  },
  {
    label: 'Account management',
    to: ACCOUNT_ROUTES.MANAGE,
    icon: Settings,
  },
];

export const AccountSettingsLayout = () => (
  <div className="mx-auto w-full max-w-6xl space-y-8 p-4 md:p-6">
    <header className="space-y-2">
      <h1 className="text-2xl font-semibold tracking-tight">Account Settings</h1>
      <p className="text-sm text-muted-foreground">
        Manage your personal information, security and account preferences.
      </p>
    </header>

    <div className="grid gap-8 lg:grid-cols-[220px_minmax(0,1fr)]">
      <aside>
        <nav
          aria-label="Account settings navigation"
          className="flex gap-1 overflow-x-auto pb-2 lg:flex-col"
        >
          {accountNavigation.map(({ label, to, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end
              className={({ isActive }) =>
                `flex shrink-0 items-center gap-3 rounded-md px-3 py-2 text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none ${isActive ? 'bg-accent font-medium text-accent-foreground' : 'text-muted-foreground hover:bg-muted hover:text-foreground'}`
              }
            >
              <Icon className="size-4" aria-hidden="true" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </aside>
      <section
        id="account-settings-content"
        className="min-w-0 space-y-6"
        aria-label="Account settings content"
      >
        <Outlet />
      </section>
    </div>
  </div>
);
