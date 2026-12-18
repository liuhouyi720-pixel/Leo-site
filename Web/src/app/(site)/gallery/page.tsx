import type { Metadata } from 'next';
import { GalleryViewer } from '@/components/GalleryViewer';
import { getGalleryPhotos } from '@/lib/content';
import '@/styles/gallery.css';

export const metadata: Metadata = { title: "Gallery | Leo's Site" };

export default async function GalleryPage() {
  const photos = await getGalleryPhotos();
  return (
    <main className="gallery-page">
      <GalleryViewer photos={photos} />
    </main>
  );
}

export const dynamic = 'force-dynamic';
