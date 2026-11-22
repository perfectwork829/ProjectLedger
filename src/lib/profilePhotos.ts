/** Profile photo gallery helpers. `profile_photo_url` = frontend display photo. */

export function parseProfilePhotos(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  const out: string[] = [];
  const seen = new Set<string>();
  for (const item of raw) {
    const url = typeof item === 'string' ? item.trim() : '';
    if (!url || seen.has(url)) continue;
    seen.add(url);
    out.push(url);
  }
  return out;
}

/**
 * Normalize gallery + display URL together.
 * Ensures display is in the gallery when set; if display missing, first gallery item becomes display.
 */
export function normalizeProfilePhotoState(
  photosRaw: unknown,
  displayRaw: string | null | undefined,
): { photos: string[]; displayUrl: string } {
  const photos = parseProfilePhotos(photosRaw);
  const display = (displayRaw || '').trim();

  if (display && !photos.includes(display)) {
    photos.unshift(display);
  }

  if (photos.length === 0) {
    return { photos: [], displayUrl: '' };
  }

  if (display && photos.includes(display)) {
    return { photos, displayUrl: display };
  }

  return { photos, displayUrl: photos[0] };
}

/** After gallery change: keep display valid (falls back to first / empty). */
export function syncDisplayAfterPhotosChange(
  photos: string[],
  currentDisplay: string,
): { photos: string[]; displayUrl: string } {
  const nextPhotos = parseProfilePhotos(photos);
  if (nextPhotos.length === 0) return { photos: [], displayUrl: '' };
  if (currentDisplay && nextPhotos.includes(currentDisplay)) {
    return { photos: nextPhotos, displayUrl: currentDisplay };
  }
  return { photos: nextPhotos, displayUrl: nextPhotos[0] };
}
