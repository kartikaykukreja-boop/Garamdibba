import { CardSkeleton, PageSkeleton } from '../../components/Skeleton.jsx'

export default function Loading() {
  return <PageSkeleton label="Loading your orders"><div className="order-list">{[0, 1, 2].map((i) => <CardSkeleton key={i} lines={2} />)}</div></PageSkeleton>
}
