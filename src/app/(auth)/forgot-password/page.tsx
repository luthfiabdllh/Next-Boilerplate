import type { Metadata } from 'next';
import { ForgotPasswordForm } from '@/features/auth/components/forgot-password-form';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { BrandMark } from '@/components/shared/brand-mark';

export const metadata: Metadata = {
  title: 'Forgot Password',
  description: 'Request a password reset link.',
};

export default function ForgotPasswordPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center">
          <BrandMark className="mx-auto mb-4 size-12 rounded-xl" />
          <h1 className="text-3xl font-bold tracking-tight">
            Forgot password?
          </h1>
          <p className="mt-2 text-muted-foreground">
            Enter your email to receive a password reset link
          </p>
        </div>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="sr-only">Forgot password form</CardTitle>
            <CardDescription className="sr-only">
              Enter your email to request a password reset
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ForgotPasswordForm />
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
