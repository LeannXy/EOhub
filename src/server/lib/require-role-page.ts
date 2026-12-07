import { redirect } from 'next/navigation';
import { getCurrentUserWithProfile } from '@/server/services/auth.service';
import { ROLE_DEFAULT_REDIRECT, type AuthUserWithProfile, type Role } from '@/types/auth';

export async function requireRolePage(allowedRoles: readonly Role[]): Promise<AuthUserWithProfile> {
  const user = await getCurrentUserWithProfile();
  if (!user) {
    redirect('/login');
  }
  if (!allowedRoles.includes(user.role)) {
    redirect(ROLE_DEFAULT_REDIRECT[user.role]);
  }
  return user;
}
