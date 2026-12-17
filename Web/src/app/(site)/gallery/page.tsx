import type { Metadata } from 'next';
import { GalleryViewer } from '@/components/GalleryViewer';
import { getGalleryPhotos } from '@/lib/content';

export const metadata: Metadata = { title: "Gallery | Leo's Site" };

export default async function GalleryPage() {
  const photos = await getGalleryPhotos();
  return (
    <main>
      <header className="page-intro">
        <h1>Gallery</h1>
        <p>Frames from campuses, cities, and the road.</p>
      </header>
      <GalleryViewer photos={photos} />
    </main>
  );
}
