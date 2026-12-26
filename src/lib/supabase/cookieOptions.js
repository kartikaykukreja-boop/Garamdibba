// Sign-in cookies last 30 days (the library default is 400) and only travel over HTTPS.
export const cookieOptions = {
  maxAge: 30 * 24 * 60 * 60,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
}
