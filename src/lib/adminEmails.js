// Who becomes an admin: everyone with a company email address, plus any extra addresses in
// the ADMIN_EMAILS server variable. Callers must check that the address is confirmed first.
export const ADMIN_DOMAIN = 'garamdibba.com'

export function isAdminEmail(email, extra = process.env.ADMIN_EMAILS ?? '') {
  const address = String(email ?? '').trim().toLowerCase()
  const parts = address.split('@')
  if (parts.length !== 2 || !parts[0]) return false
  // The whole domain must match: not evil-garamdibba.com, garamdibba.com.evil.com or a subdomain.
  if (parts[1] === ADMIN_DOMAIN) return true
  return extra.split(',').some((entry) => entry.trim().toLowerCase() === address)
}
