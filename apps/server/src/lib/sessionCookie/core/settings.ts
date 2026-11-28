export const cookieName = 'season_one';

export function getCookieOptions(isSecure: boolean) {
  return { path: '/', httpOnly: true, sameSite: 'Lax' as const, secure: isSecure };
}
