import { Layers3 } from 'lucide-react';
import { Link } from 'react-router';

interface Props {
  href?: string;
  collapsed?: boolean;
}

export const StageGateLogo = ({ href = '/', collapsed }: Props) => (
  <Link
    to={href}
    aria-label="StageGate home"
    className="inline-flex min-w-0 items-center gap-2.5 rounded-md font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
  >
    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
      <Layers3 className="size-5" aria-hidden="true" />
    </span>

    {!collapsed && <span className="truncate text-lg tracking-tight">StageGate</span>}
  </Link>
);
