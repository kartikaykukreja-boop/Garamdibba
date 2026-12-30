import { CardSkeleton, PageSkeleton } from '../../components/Skeleton.jsx'

export default function Loading() {
  return <PageSkeleton label="Loading your account"><div className="detail-grid"><CardSkeleton lines={4} /><CardSkeleton lines={4} /></div></PageSkeleton>
}
