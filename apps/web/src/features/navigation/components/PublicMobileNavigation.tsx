import { Menu } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router';

import {
  Button,
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui';
import { PublicAuthActions } from '@/features/auth';

export const PublicMobileNavigation = () => {
  const [open, setOpen] = useState(false);

  const location = useLocation();

  useEffect(() => {
    setOpen(false);
  }, [location.key]);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label="Open public navigation"
        >
          <Menu className="size-5" aria-hidden="true" />
        </Button>
      </SheetTrigger>
      <SheetContent side="right" className="w-[min(20rem,100vw)]">
        <SheetHeader>
          <SheetTitle>StageGate</SheetTitle>
          <SheetDescription>Explore StageGate and access your content.</SheetDescription>
        </SheetHeader>

        <nav aria-label="Mobile public navigation" className="mt-6 flex flex-col gap-4 px-4">
          <Link
            to="/"
            onClick={() => {
              setOpen(false);
            }}
            className="rounded-md px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            Home
          </Link>
          <div className="flex flex-wrap gap-2">
            <PublicAuthActions />
          </div>
        </nav>
      </SheetContent>
    </Sheet>
  );
};
