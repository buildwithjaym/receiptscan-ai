const MAX_DIMENSION = 2400;
const SKIP_OPTIMIZATION_BELOW_BYTES = 1.5 * 1024 * 1024;
const JPEG_QUALITY = 0.9;

const SUPPORTED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function loadImage(file: File): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const image = new Image();

    image.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(image);
    };

    image.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Unable to read the receipt image."));
    };

    image.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Unable to optimize the receipt image."));
          return;
        }

        resolve(blob);
      },
      mimeType,
      mimeType === "image/jpeg" ? JPEG_QUALITY : undefined
    );
  });
}

export async function optimizeReceiptImage(file: File): Promise<File> {
  if (!SUPPORTED_IMAGE_TYPES.has(file.type)) {
    throw new Error("Unsupported image format. Use JPG, PNG or WebP.");
  }

  if (file.size === 0) {
    throw new Error("The selected receipt image is empty.");
  }

  const image = await loadImage(file);
  const originalWidth = image.naturalWidth;
  const originalHeight = image.naturalHeight;

  if (!originalWidth || !originalHeight) {
    throw new Error("The receipt image has invalid dimensions.");
  }

  const longestSide = Math.max(originalWidth, originalHeight);

  if (
    longestSide <= MAX_DIMENSION &&
    file.size <= SKIP_OPTIMIZATION_BELOW_BYTES
  ) {
    return file;
  }

  const scale = Math.min(1, MAX_DIMENSION / longestSide);
  const width = Math.max(1, Math.round(originalWidth * scale));
  const height = Math.max(1, Math.round(originalHeight * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;

  const context = canvas.getContext("2d");

  if (!context) {
    throw new Error("Unable to initialize image optimization.");
  }

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(image, 0, 0, width, height);

  // Keep PNG receipts lossless. Convert JPEG and WebP to compressed JPEG.
  const outputMimeType =
    file.type === "image/png" ? "image/png" : "image/jpeg";

  try {
    const blob = await canvasToBlob(canvas, outputMimeType);

    // Do not replace an already smaller image with a larger one
    // unless resizing was necessary to respect the dimension limit.
    if (blob.size >= file.size && scale === 1) {
      return file;
    }

    const extension =
      outputMimeType === "image/png" ? "png" : "jpg";

    return new File(
      [blob],
      `receipt-${Date.now()}.${extension}`,
      {
        type: outputMimeType,
        lastModified: Date.now(),
      }
    );
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}
