// Cloudinary unsigned upload helper with client-side downscale for large files.
const CLOUD_NAME = "dkkmdjcva";
const UPLOAD_PRESET = "akhil_unsigned";
const MAX_BYTES = 20 * 1024 * 1024; // 20MB

export type CloudinaryResult = {
  secure_url: string;
  public_id: string;
  width: number;
  height: number;
  bytes: number;
  format: string;
};

async function fileToImage(file: Blob): Promise<HTMLImageElement> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.decoding = "async";
    img.src = url;
    await img.decode();
    return img;
  } finally {
    // Object URL revoked after we're done drawing (caller responsibility ok since decoded)
    setTimeout(() => URL.revokeObjectURL(url), 0);
  }
}

async function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => (b ? resolve(b) : reject(new Error("Canvas encode failed"))),
      "image/jpeg",
      quality
    );
  });
}

/** Downscale iteratively until under MAX_BYTES. Returns original if already small. */
export async function shrinkIfNeeded(file: File): Promise<Blob> {
  if (file.size <= MAX_BYTES) return file;
  const img = await fileToImage(file);
  let maxDim = 3000;
  let quality = 0.85;
  for (let i = 0; i < 8; i++) {
    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
    const w = Math.round(img.width * scale);
    const h = Math.round(img.height * scale);
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2d unavailable");
    ctx.drawImage(img, 0, 0, w, h);
    const blob = await canvasToBlob(canvas, quality);
    if (blob.size <= MAX_BYTES) return blob;
    // Reduce further next iteration
    if (quality > 0.5) quality -= 0.1;
    else maxDim = Math.round(maxDim * 0.8);
  }
  throw new Error("Could not compress image below 20MB");
}

export type UploadStage = "resizing" | "uploading" | "saving" | "done";
export type UploadEvent = { stage: UploadStage; pct: number };

export async function uploadToCloudinary(
  file: File,
  onEvent?: (e: UploadEvent) => void
): Promise<CloudinaryResult> {
  onEvent?.({ stage: "resizing", pct: 0 });
  const blob = await shrinkIfNeeded(file);
  onEvent?.({ stage: "uploading", pct: 0 });

  const form = new FormData();
  form.append("file", blob, file.name.replace(/\.[^.]+$/, ".jpg"));
  form.append("upload_preset", UPLOAD_PRESET);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`);
    xhr.upload.onprogress = (e) => {
      if (e.lengthComputable && onEvent) {
        onEvent({ stage: "uploading", pct: Math.round((e.loaded / e.total) * 100) });
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          onEvent?.({ stage: "uploading", pct: 100 });
          resolve(JSON.parse(xhr.responseText));
        } catch (err) { reject(err); }
      } else {
        reject(new Error(`Cloudinary upload failed: ${xhr.status} ${xhr.responseText}`));
      }
    };
    xhr.onerror = () => reject(new Error("Network error uploading to Cloudinary"));
    xhr.send(form);
  });
}

