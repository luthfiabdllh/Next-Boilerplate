import type { ReactNode } from 'react';
import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { BrandMark } from '@/components/shared/brand-mark';

interface AuthPageShellProps {
  title: string;
  description?: string;
  children: ReactNode;
}

/** Layout of the standalone auth pages (reset password, verify email, invitations). */
export function AuthPageShell({ title, description, children }: AuthPageShellProps) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <BrandMark className="mx-auto mb-4 size-12 rounded-xl" />
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          {description && <p className="mt-2 text-muted-foreground">{description}</p>}
        </div>
        <Card>
          <CardContent className="pt-6">{children}</CardContent>
        </Card>
        <p className="text-center text-sm text-muted-foreground">
          <Link
            href="/login"
            className="font-medium text-primary underline-offset-4 hover:underline"
          >
            Back to sign in
          </Link>
        </p>
      </div>
    </main>
  );
}

/** Shown when a page is opened without a valid `?token=`. */
export function InvalidLinkMessage() {
  return (
    <p role="alert" className="text-sm text-destructive">
      This link is invalid or incomplete. Open the latest email you received, or request a new link.
    </p>
  );
}
