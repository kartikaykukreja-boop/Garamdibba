import { CardSkeleton, PageSkeleton } from '../../components/Skeleton.jsx'

export default function Loading() {
  return <PageSkeleton label="Loading today’s drops"><div className="order-list">{[0, 1, 2].map((i) => <CardSkeleton key={i} lines={4} />)}</div></PageSkeleton>
}
