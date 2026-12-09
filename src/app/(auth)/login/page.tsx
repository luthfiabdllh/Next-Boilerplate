import type { Metadata } from 'next';
import Link from 'next/link';
import { LoginFlow } from '@/features/auth/components/login-flow';
import { OAUTH_ERROR_MESSAGES, OAuthButtons } from '@/features/auth/components/oauth-buttons';
import { getOAuthProviders } from '@/features/auth/api/oauth-providers';
import { safeRedirectPath } from '@/lib/safe-redirect';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { BrandMark } from '@/components/shared/brand-mark';
import { siteConfig } from '@/config/site';

export const metadata: Metadata = {
  title: 'Sign In',
  description: 'Sign in to access your dashboard.',
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}) {
  const params = await searchParams;
  const redirectTo = safeRedirectPath(params.next);
  // After a provider redirect: a 2FA step to resume, or an error code
  const initialStep =
    params.step === 'mfa_required' || params.step === 'mfa_setup_required'
      ? params.step
      : undefined;
  const oauthError = typeof params.error === 'string' ? OAUTH_ERROR_MESSAGES[params.error] : null;
  const providers = initialStep ? [] : await getOAuthProviders();

  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        {/* Logo / Brand */}
        <div className="text-center">
          <BrandMark className="mx-auto mb-4 size-12 rounded-xl" />
          <h1 className="text-3xl font-bold tracking-tight">Welcome back</h1>
          <p className="mt-2 text-muted-foreground">Sign in to {siteConfig.name}</p>
        </div>

        {/* Login Card */}
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="sr-only">Login form</CardTitle>
            <CardDescription className="sr-only">Enter your credentials to sign in</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {oauthError && (
              <p
                role="alert"
                className="rounded-md border border-destructive/50 p-3 text-sm text-destructive"
              >
                {oauthError}
              </p>
            )}
            <LoginFlow redirectTo={redirectTo} initialStep={initialStep} />
            <OAuthButtons providers={providers} next={redirectTo} />
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-sm text-muted-foreground">
          Don&apos;t have an account?{' '}
          <Link
            href="/register"
            className="font-medium text-primary underline-offset-4 hover:underline"
            aria-label="Navigate to sign up page"
          >
            Sign up
          </Link>
        </p>
      </div>
    </main>
  );
}
