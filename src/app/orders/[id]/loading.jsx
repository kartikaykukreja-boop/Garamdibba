import { CardSkeleton, PageSkeleton } from '../../../components/Skeleton.jsx'

export default function Loading() {
  return <PageSkeleton label="Loading your order"><div className="detail-grid"><CardSkeleton lines={6} /><CardSkeleton lines={4} /></div></PageSkeleton>
}
