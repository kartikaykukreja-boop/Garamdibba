export const clean = (value, max) => String(value ?? '').trim().slice(0, max)

// Text for the admin user search. Only characters found in names, emails and phone numbers get
// through, so a search can't add conditions to the database filter it's placed in.
export const searchTerm = (value) => String(value ?? '').replace(/[^\p{L}\p{M}\p{N}@._+\- ]/gu, '').trim().slice(0, 60)

// Indian mobile number → 10 digits, or null.
export function normalisePhone(value) {
  const digits = String(value ?? '').replace(/\D/g, '').slice(-10)
  return /^[6-9]\d{9}$/.test(digits) ? digits : null
}
