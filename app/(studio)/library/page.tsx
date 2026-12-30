import type { Metadata } from 'next'

import { VideoLibraryView } from '@/components/library/video-library-view'

export const metadata: Metadata = {
  title: 'Video Library',
}

export default function LibraryPage() {
  return <VideoLibraryView />
}
