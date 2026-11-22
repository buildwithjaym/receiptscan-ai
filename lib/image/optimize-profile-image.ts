
const MAX_INPUT_SIZE = 10 * 1024 * 1024;
const MAX_OUTPUT_SIZE = 2 * 1024 * 1024;
const MAX_DIMENSION = 512;

const SUPPORTED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
];

export async function optimizeProfileImage(
  file: File
): Promise<File> {
  if (!SUPPORTED_TYPES.includes(file.type)) {
    throw new Error("Please select a JPG, PNG, or WebP image.");
  }

  if (!file.size || file.size > MAX_INPUT_SIZE) {
    throw new Error("The original image must not exceed 10 MB.");
  }

  let bitmap: ImageBitmap;

  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Unable to read this image.");
  }

  try {
    const scale = Math.min(
      1,
      MAX_DIMENSION / Math.max(bitmap.width, bitmap.height)
    );

    const width = Math.max(1, Math.round(bitmap.width * scale));
    const height = Math.max(1, Math.round(bitmap.height * scale));

    const canvas = document.createElement("canvas");

    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");

    if (!context) {
      throw new Error("Unable to optimize this image.");
    }

    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "high";

    context.drawImage(bitmap, 0, 0, width, height);

    let optimizedBlob: Blob | null = null;

    for (const quality of [0.82, 0.72, 0.62]) {
      optimizedBlob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob(resolve, "image/webp", quality);
      });

      if (!optimizedBlob) {
        throw new Error("Image compression failed.");
      }

      if (optimizedBlob.type !== "image/webp") {
        throw new Error("Your browser does not support WebP encoding.");
      }

      if (optimizedBlob.size <= MAX_OUTPUT_SIZE) {
        break;
      }
    }

    if (!optimizedBlob || optimizedBlob.size > MAX_OUTPUT_SIZE) {
      throw new Error("Unable to reduce the image to the required size.");
    }

    return new File(
      [optimizedBlob],
      "profile-avatar.webp",
      {
        type: "image/webp",
        lastModified: Date.now(),
      }
    );
  } finally {
    bitmap.close();
  }
}
