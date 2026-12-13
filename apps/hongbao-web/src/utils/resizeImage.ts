/**
 * Center-crops an image to a square and scales it down to `size` px, as a
 * JPEG. Used for profile pictures so a multi-MB phone photo uploads as a
 * ~20-40 KB file. Images smaller than `size` are not scaled up.
 */
export const resizeImageToSquare = async (
  file: File,
  size = 256,
  quality = 0.85,
): Promise<Blob> => {
  const bitmap = await createImageBitmap(file);
  try {
    const side = Math.min(bitmap.width, bitmap.height);
    const out = Math.min(size, side);
    const canvas = document.createElement("canvas");
    canvas.width = out;
    canvas.height = out;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas is not supported");

    // JPEG has no alpha: give transparent PNGs a white background.
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, out, out);
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(
      bitmap,
      (bitmap.width - side) / 2,
      (bitmap.height - side) / 2,
      side,
      side,
      0,
      0,
      out,
      out,
    );

    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(
        (blob) => (blob ? resolve(blob) : reject(new Error("Encode failed"))),
        "image/jpeg",
        quality,
      ),
    );
  } finally {
    bitmap.close();
  }
};
