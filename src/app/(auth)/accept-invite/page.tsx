import type { Metadata } from 'next';
import { AuthPageShell, InvalidLinkMessage } from '@/components/shared/auth-page-shell';
import { AcceptInvitationForm } from '@/features/auth/components/accept-invitation-form';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Accept Invitation',
  description: 'Create your account from an invitation.',
};

/** Link from the invitation email (`?token=`). */
export default async function AcceptInvitePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const { token } = await searchParams;

  return (
    <AuthPageShell title="You're invited" description={`Create your ${siteConfig.name} account.`}>
      {typeof token === 'string' && token.length >= 16 ? (
        <AcceptInvitationForm token={token} />
      ) : (
        <InvalidLinkMessage />
      )}
    </AuthPageShell>
  );
}
