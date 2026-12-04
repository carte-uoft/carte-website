// The homepage photograph, shared by the desktop hero column and the
// photo that follows the front doors below lg.
import { getImage } from 'astro:assets';
import heroImage from './hero-image.jpg';

export { heroImage };
export const heroAlt =
  'Laptop on a lectern showing the welcome slide for the Carte and Data Sciences Institute machine learning bootcamp for faculty, with participants talking at round tables in the classroom behind';

export const BLANK_GIF =
  'data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw==';

const HERO_WIDTHS = [400, 640, 800, 1120] as const;

export async function getHeroImages() {
  const [avifSources, webpSources, fallback] = await Promise.all([
    Promise.all(
      HERO_WIDTHS.map(async (width) => {
        const img = await getImage({ src: heroImage, width, format: 'avif', quality: 50 });
        return `${img.src} ${width}w`;
      })
    ),
    Promise.all(
      HERO_WIDTHS.map(async (width) => {
        const img = await getImage({ src: heroImage, width, format: 'webp', quality: 50 });
        return `${img.src} ${width}w`;
      })
    ),
    getImage({ src: heroImage, width: 1120, format: 'webp', quality: 50 }),
  ]);

  return {
    avifSrcset: avifSources.join(', '),
    webpSrcset: webpSources.join(', '),
    fallbackSrc: fallback.src,
  };
}
