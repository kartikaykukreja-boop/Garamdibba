import { CardSkeleton, PageSkeleton, StatsSkeleton } from '../../components/Skeleton.jsx'

export default function Loading() {
  return <PageSkeleton label="Loading the kitchen"><StatsSkeleton /><CardSkeleton lines={8} /></PageSkeleton>
}
