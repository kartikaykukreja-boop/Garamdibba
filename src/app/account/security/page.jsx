import { requireSession } from '../../../lib/auth.js'
import { createClient } from '../../../lib/supabase/server.js'
import { safeNextPath } from '../../../lib/safeRedirect.js'
import AccountNav from '../../../components/AccountNav.jsx'
import MfaPanel from './MfaPanel.jsx'

export const metadata = { title: '2-step login | Garam Dibba', robots: { index: false } }

// Optional authenticator setup for users who choose to use it.
export default async function SecurityPage({ searchParams }) {
  const params = await searchParams
  const session = await requireSession('/account/security')
  const next = safeNextPath(params.next, session.profile.role === 'admin' ? '/admin' : '/account')
  const { mfa } = (await createClient()).auth
  const [{ data: factors }, { data: assurance }] = await Promise.all([
    mfa.listFactors(),
    mfa.getAuthenticatorAssuranceLevel(),
  ])
  const hasFactor = Boolean(factors?.totp?.length)

  return (
    <main className="app-page">
      <div className="shell app-narrow">
        <AccountNav profile={session.profile} active="/account" />
        <div className="app-card">
          <p className="eyebrow">Account security</p>
          <h1 className="app-title">2-step login</h1>
          {assurance?.currentLevel === 'aal2' ? (
            <p className="app-alert app-alert-ok">2-step login is on for this session.</p>
          ) : (
            <MfaPanel hasFactor={hasFactor} next={next} />
          )}
        </div>
      </div>
    </main>
  )
}
