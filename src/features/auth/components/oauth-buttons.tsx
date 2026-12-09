import { Button } from '@/components/ui/button';

const LABELS: Record<string, string> = { google: 'Google' };

/** Messages for `/login?error=<code>` after a provider redirect. */
export const OAUTH_ERROR_MESSAGES: Record<string, string> = {
  AUTH_OAUTH_CANCELLED: 'Sign-in was cancelled.',
  AUTH_OAUTH_FAILED: 'Sign-in with the provider failed. Please try again.',
  AUTH_OAUTH_PROVIDER_UNAVAILABLE: 'This sign-in method is not available.',
  AUTH_OAUTH_EMAIL_NOT_VERIFIED: 'Your email address is not verified with this provider.',
  AUTH_OAUTH_NO_ACCOUNT: 'There is no account for this email, and sign-up is not open.',
  AUTH_USER_INACTIVE: 'This account has been deactivated.',
  AUTH_REGISTRATION_CLOSED: 'Sign-up is closed. Ask an administrator for an account.',
  AUTH_REGISTRATION_INVITE_ONLY:
    'Sign-up is by invitation only. Ask an administrator for an invite.',
  AUTH_OAUTH_REDIRECT_NOT_ALLOWED: 'This sign-in method is not configured for this site.',
};

interface OAuthButtonsProps {
  providers: { name: string }[];
  /** Post-login path, already validated by `safeRedirectPath()`. */
  next: string;
}

/**
 * "Continue with Google" — plain links: the BFF redirects the browser to the
 * provider (`/api/auth/oauth/[provider]`). Nothing renders when the backend
 * has no provider enabled.
 */
export function OAuthButtons({ providers, next }: OAuthButtonsProps) {
  if (providers.length === 0) return null;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-3 text-xs text-muted-foreground uppercase">
        <span className="h-px flex-1 bg-border" />
        or
        <span className="h-px flex-1 bg-border" />
      </div>
      {providers.map(({ name }) => (
        <Button key={name} asChild variant="outline" className="w-full">
          <a id={`oauth-${name}`} href={`/api/auth/oauth/${name}?next=${encodeURIComponent(next)}`}>
            Continue with {LABELS[name] ?? name}
          </a>
        </Button>
      ))}
    </div>
  );
}
