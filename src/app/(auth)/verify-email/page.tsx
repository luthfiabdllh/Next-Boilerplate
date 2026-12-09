import type { Metadata } from 'next';
import { AuthPageShell, InvalidLinkMessage } from '@/components/shared/auth-page-shell';
import { VerifyEmailStatus } from '@/features/auth/components/verify-email-status';

export const metadata: Metadata = {
  title: 'Verify Email',
  description: 'Confirm your email address.',
};

/** Link from the verification email (`?token=`). */
export default async function VerifyEmailPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { token } = await searchParams;

  return (
    <AuthPageShell title="Verify your email">
      {typeof token === 'string' && token.length >= 16 ? (
        <VerifyEmailStatus token={token} />
      ) : (
        <InvalidLinkMessage />
      )}
    </AuthPageShell>
  );
}
