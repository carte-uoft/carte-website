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

async function buildHeroVariants(format: 'avif' | 'webp') {
  return Promise.all(
    HERO_WIDTHS.map(async (width) => {
      const img = await getImage({ src: heroImage, width, format, quality: 50 });
      return { width, src: img.src };
    })
  );
}

export async function getHeroImages() {
  const [avif, webp] = await Promise.all([
    buildHeroVariants('avif'),
    buildHeroVariants('webp'),
  ]);

  return {
    avifSrcset: avif.map(({ src, width }) => `${src} ${width}w`).join(', '),
    webpSrcset: webp.map(({ src, width }) => `${src} ${width}w`).join(', '),
    fallbackSrc: webp[webp.length - 1].src,
  };
}
