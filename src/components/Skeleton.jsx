// Grey placeholders in the shape of the page that's loading, so nothing jumps when it arrives.
export function Bone({ w = '100%', h = 16, r = 8 }) {
  return <span className="bone" style={{ width: w, height: h, borderRadius: r }} />
}

export function CardSkeleton({ lines = 3 }) {
  return (
    <div className="app-card bone-card">
      <Bone w="45%" h={22} />
      {Array.from({ length: lines }, (_, i) => <Bone key={i} w={i % 2 ? '70%' : '90%'} />)}
    </div>
  )
}

export function StatsSkeleton() {
  return (
    <div className="stat-row">
      {[0, 1, 2, 3].map((i) => <div key={i} className="stat-tile bone-card"><Bone w="60%" h={12} /><Bone w="40%" h={28} /></div>)}
    </div>
  )
}

export function PageSkeleton({ label, children }) {
  return (
    <main className="app-page" aria-busy="true">
      <div className="shell">
        <p className="sr-only" role="status">{label}</p>
        <div aria-hidden="true">
          <div className="bone-nav">{[70, 90, 76].map((w) => <Bone key={w} w={w} h={36} r={999} />)}</div>
          <div className="app-head bone-card"><Bone w="min(340px, 80%)" h={36} /></div>
          {children}
        </div>
      </div>
    </main>
  )
}
