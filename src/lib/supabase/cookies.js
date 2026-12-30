// Login cookie settings, shared by the browser, the server and the proxy.
// Secure: only ever sent over HTTPS. SameSite=Lax: not sent with requests other sites make.
// They can't be httpOnly: live tracking and sign-in run Supabase in the browser and read them.
// The strict Content-Security-Policy in next.config.mjs is the protection for that.
export const cookieOptions = { path: '/', sameSite: 'lax', secure: process.env.NODE_ENV === 'production' }
