import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui';

import type { PropsWithChildren, ReactNode } from 'react';

interface AuthCardProps {
  title: string;
  description: string;
  footer?: ReactNode;
}

export const AuthCard = ({
  title,
  description,
  children,
  footer,
}: PropsWithChildren<AuthCardProps>) => (
  <div className="mx-auto w-full max-w-md px-4">
    <Card className="w-full">
      <CardHeader className="space-y-2">
        <CardTitle className="text-2xl">{title}</CardTitle>

        <CardDescription>{description}</CardDescription>
      </CardHeader>

      <CardContent>{children}</CardContent>

      {footer && <CardFooter className="justify-center text-sm">{footer}</CardFooter>}
    </Card>
  </div>
);
