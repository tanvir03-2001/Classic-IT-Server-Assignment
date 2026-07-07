export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;
export const MAX_IMAGE_SIZE_MB = 5;

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/bmp",
  "image/tiff",
] as const;

export const ALLOWED_IMAGE_LABEL = "JPG, PNG, GIF, WebP, BMP, TIFF";

export type AllowedImageMimeType = (typeof ALLOWED_IMAGE_MIME_TYPES)[number];

export const isAllowedImageMimeType = (
  mimetype: string
): mimetype is AllowedImageMimeType =>
  (ALLOWED_IMAGE_MIME_TYPES as readonly string[]).includes(mimetype);

export const validateImageFile = (
  mimetype: string,
  size: number
): string | null => {
  if (!isAllowedImageMimeType(mimetype)) {
    return `Unsupported image format. Allowed formats: ${ALLOWED_IMAGE_LABEL}.`;
  }

  if (size > MAX_IMAGE_SIZE_BYTES) {
    return `Image size must be less than ${MAX_IMAGE_SIZE_MB}MB.`;
  }

  return null;
};
