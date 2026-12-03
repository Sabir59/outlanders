import { ACCEPTED_UPLOAD_TYPES, FALLBACK_UPLOAD_TYPE, MAX_SOURCE_BYTES, MAX_UPLOAD_BYTES, MAX_UPLOAD_EDGE, STORED_UPLOAD_TYPE, type UploadType } from "@/lib/media";

/** Why a picked file can't be used, in the owner's words; null when it can. */
export function sourceProblem(file: { type: string; size: number }) {
  if (!(file.type in ACCEPTED_UPLOAD_TYPES)) return "Use a JPG, PNG or WebP photo.";
  if (file.size > MAX_SOURCE_BYTES) return "That photo is over 30 MB. Choose a smaller one.";
  return null;
}

function toBlob(canvas: HTMLCanvasElement, type: UploadType, quality: number) {
  return new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, type, quality));
}

/**
 * Browser only: any JPG, PNG or WebP → a WebP (a JPEG in browsers that can't write WebP) of at most MAX_UPLOAD_BYTES
 * (200 KB) and `maxEdge` px on its longest side. Lowers the quality first, then the size, so a phone photo arrives
 * small without the owner doing anything. Throws a readable Error when the photo can't be read or squeezed that small.
 */
export async function compressImage(file: File, maxEdge = MAX_UPLOAD_EDGE): Promise<File> {
  const problem = sourceProblem(file);
  if (problem) throw new Error(problem);

  const bitmap = await createImageBitmap(file).catch(() => null);
  if (!bitmap) throw new Error("That photo couldn’t be read. Try another one.");

  let scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  let type: UploadType = STORED_UPLOAD_TYPE;
  try {
    for (let attempt = 0; attempt < 8; attempt++) {
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const context = canvas.getContext("2d");
      if (!context) break;
      context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.82, 0.72, 0.62]) {
        let blob = await toBlob(canvas, type, quality);
        // A browser without a WebP encoder hands back a PNG: use JPEG from then on.
        if (blob && blob.type !== type) {
          type = FALLBACK_UPLOAD_TYPE;
          blob = await toBlob(canvas, type, quality);
        }
        if (!blob) throw new Error("That photo couldn’t be prepared. Try another one.");
        if (blob.size <= MAX_UPLOAD_BYTES) {
          const name = `${file.name.replace(/\.[^.]+$/, "") || "photo"}.${ACCEPTED_UPLOAD_TYPES[type]}`;
          return new File([blob], name, { type });
        }
      }
      scale *= 0.8;
    }
  } finally {
    bitmap.close();
  }
  throw new Error("That photo couldn’t be made small enough. Try another one.");
}
