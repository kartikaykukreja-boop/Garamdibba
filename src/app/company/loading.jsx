import { CardSkeleton, PageSkeleton, StatsSkeleton } from '../../components/Skeleton.jsx'

export default function Loading() {
  return <PageSkeleton label="Loading the company dashboard"><StatsSkeleton /><CardSkeleton lines={6} /></PageSkeleton>
}
