import { StageGateLogo } from '@/components/branding';

export const PublicFooter = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="border-t bg-background">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-8 sm:flex-row sm:justify-between sm:px-6 lg:px-8">
        <StageGateLogo />
        <p className="text-sm text-muted-foreground">© {year} StageGate. All rights reserved.</p>
      </div>
    </footer>
  );
};
