import { apiSuccess } from '@/lib/api-response';
import { getOAuthProviders } from '@/features/auth/api/oauth-providers';

/** GET /api/auth/oauth/providers — enabled sign-in providers (public). */
export async function GET() {
  return apiSuccess({ providers: await getOAuthProviders() });
}
