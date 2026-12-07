export async function logoutAndRedirect(): Promise<boolean> {
  try {
    const response = await fetch('/api/auth/logout', {
      method: 'POST',
      cache: 'no-store',
    });

    if (!response.ok) return false;

    window.location.replace('/login');
    return true;
  } catch {
    return false;
  }
}