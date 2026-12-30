import { CardSkeleton, PageSkeleton } from '../../components/Skeleton.jsx'

export default function Loading() {
  return <PageSkeleton label="Loading the order page"><CardSkeleton lines={8} /></PageSkeleton>
}
