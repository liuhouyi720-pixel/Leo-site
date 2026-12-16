import type { Metadata } from 'next';
import { GalleryViewer } from '@/components/GalleryViewer';
import { SiteFooter } from '@/components/SiteFooter';
import { SiteHeader } from '@/components/SiteHeader';
import { getGalleryPhotos } from '@/lib/content';

export const metadata: Metadata = {
  title: "Gallery | Leo's Site",
};

export default async function GalleryPage() {
  const photos = await getGalleryPhotos();

  return (
    <>
      <SiteHeader activePage="gallery" ctaMode="contact" />

      <main className="page-main">
        <GalleryViewer photos={photos} />
      </main>

      <SiteFooter variant="gallery" />
    </>
  );
}
