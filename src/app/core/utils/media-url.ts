import { environment } from '../../../environments/environment';
import { StrapiMedia } from '../models/producto.model';

/** Strapi's resized copies, smallest to largest (thumbnail ~245px, small 500, medium 750, large 1000). */
export type MediaFormat = 'thumbnail' | 'small' | 'medium' | 'large';

const ORDER: MediaFormat[] = ['thumbnail', 'small', 'medium', 'large'];

/**
 * URL of an uploaded image at the requested size. Strapi only creates the formats smaller than
 * the original, so when the wanted one is missing it tries the next larger one and finally falls
 * back to the original file. A resized copy that is heavier than the original (it happens with
 * PNGs) is skipped. Cards should ask for `small`, full-width views for `large`.
 */
export function mediaUrl(
  media: StrapiMedia | null | undefined,
  format: MediaFormat = 'small',
): string | null {
  if (!media?.url) return null;
  const formats = media.formats ?? {};
  for (const name of ORDER.slice(ORDER.indexOf(format))) {
    const copy = formats[name];
    if (!copy?.url) continue;
    if (copy.size && media.size && copy.size >= media.size) break;
    return environment.apiUrl + copy.url;
  }
  return environment.apiUrl + media.url;
}
