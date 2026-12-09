import type { Metadata } from 'next';
import { verifySession } from '@/lib/verify-session';
import { getCurrentUserServer } from '@/features/auth/api/server-fetch';
import { ProfileForm } from '@/features/auth/components/profile-form';
import { ChangePasswordForm } from '@/features/auth/components/change-password-form';
import { MfaSettings } from '@/features/auth/components/mfa-settings';
import { LinkedAccounts } from '@/features/auth/components/linked-accounts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import type { User } from '@/features/auth/types';

export const metadata: Metadata = {
  title: 'Profile',
  description: 'Manage your profile and account settings.',
};

export default async function ProfilePage() {
  // The backend profile carries `version` (optimistic locking); the session
  // claims are a fallback when the backend is unreachable.
  const [session, current] = await Promise.all([verifySession(), getCurrentUserServer()]);

  const user: User & { version: number } = {
    id: current?.id ?? session?.userId ?? '',
    email: current?.email ?? session?.email ?? '',
    name: current?.name ?? (typeof session?.name === 'string' ? session.name : 'User'),
    role: current?.role ?? (session?.role as User['role']) ?? 'user',
    version: current?.version ?? 1,
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Profile</h1>
        <p className="mt-1 text-muted-foreground">
          Manage your personal profile and security settings.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Personal Info Card */}
        <Card>
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Update your profile details.</CardDescription>
          </CardHeader>
          <CardContent>
            <ProfileForm key={user.version} user={user} />
          </CardContent>
        </Card>

        {/* Change Password Card */}
        <Card>
          <CardHeader>
            <CardTitle>Change Password</CardTitle>
            <CardDescription>
              Ensure your account is using a long, random password to stay secure. Your other
              devices will be signed out.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChangePasswordForm />
          </CardContent>
        </Card>

        {/* Security Card */}
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Security</CardTitle>
            <CardDescription>Two-factor authentication and linked sign-in methods.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-8 md:grid-cols-2">
            <section aria-label="Two-factor authentication">
              <MfaSettings />
            </section>
            <section aria-label="Linked accounts" className="space-y-3">
              <h3 className="font-medium">Linked accounts</h3>
              <LinkedAccounts />
            </section>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
