import type { Metadata } from 'next';
import { AuthPageShell, InvalidLinkMessage } from '@/components/shared/auth-page-shell';
import { ResetPasswordForm } from '@/features/auth/components/reset-password-form';

export const metadata: Metadata = {
  title: 'Reset Password',
  description: 'Choose a new password.',
};

/** Link from the reset email (`?token=`), or the first-password email (`&setup=1`). */
export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { token, setup } = await searchParams;
  const isSetup = setup === '1';

  return (
    <AuthPageShell
      title={isSetup ? 'Set your password' : 'Reset your password'}
      description={isSetup ? 'Choose a password for your new account.' : 'Choose a new password.'}
    >
      {typeof token === 'string' && token.length >= 16 ? (
        <ResetPasswordForm token={token} setup={isSetup} />
      ) : (
        <InvalidLinkMessage />
      )}
    </AuthPageShell>
  );
}
