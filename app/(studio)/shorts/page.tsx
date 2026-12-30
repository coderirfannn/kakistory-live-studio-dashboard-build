import type { Metadata } from 'next'
import { ShortsStudioView } from '@/components/shorts/shorts-studio-view'

export const metadata: Metadata = {
  title: 'Shorts Studio',
}

export default function ShortsPage() {
  return <ShortsStudioView />
}
