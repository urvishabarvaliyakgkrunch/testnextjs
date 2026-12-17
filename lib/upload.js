import "server-only";
import path from "node:path";
import { mkdir, writeFile, unlink } from "node:fs/promises";
import { put, del } from "@vercel/blob";

const TYPES = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };
const MAX_BYTES = 3 * 1024 * 1024;
const ASSETS_DIR = path.join(process.cwd(), "public", "assets");
const isProd = process.env.NODE_ENV === "production";

// Saves an uploaded file. Order of preference:
//   1. Vercel Blob (when BLOB_READ_WRITE_TOKEN is set)
//   2. public/assets/<folder>/ on disk (local development only)
async function saveFile(file, folder) {
  const ext = TYPES[file.type];
  if (!ext) return { error: "Image must be JPG, PNG, WEBP or GIF." };
  if (file.size > MAX_BYTES) return { error: "Image must be 3 MB or smaller." };

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    const blob = await put(`${folder}/${Date.now()}.${ext}`, file, {
      access: "public",
      addRandomSuffix: true,
      contentType: file.type,
    });
    return { url: blob.url };
  }
  if (isProd) {
    return {
      error:
        "Uploads cannot be saved on the server here. Put the image in public/assets, commit it, and enter its path (like /assets/my-image.jpg) in the Image path field.",
    };
  }
  const dir = path.join(ASSETS_DIR, folder);
  await mkdir(dir, { recursive: true });
  const name = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`;
  await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
  return { url: `/assets/${folder}/${name}` };
}

// Decides the final image URL from the form: an uploaded file wins, otherwise the
// "Image path" text field (empty = no image). Returns { url } or { error }.
export async function resolveImage(formData, folder) {
  const file = formData.get("image");
  if (file && typeof file !== "string" && file.size > 0) return saveFile(file, folder);

  const v = String(formData.get("imagePath") || "").trim();
  if (!v) return { url: null };
  if (v.length > 500) return { error: "Image path is too long." };
  const okLocal = v.startsWith("/assets/") && !v.includes("..") && !/[\s\\]/.test(v);
  const okRemote = /^https:\/\/\S+$/.test(v);
  if (!okLocal && !okRemote) {
    return { error: "Image path must start with /assets/ (a file in public/assets) or https://" };
  }
  return { url: v };
}

// Deletes an image we stored (Blob, or a file we saved in public/assets/<folder>/).
// Images you placed by hand elsewhere in public/assets are never deleted.
export async function removeImage(url) {
  if (!url) return;
  try {
    if (url.startsWith("/assets/")) {
      if (isProd) return;
      const file = path.resolve(path.join(process.cwd(), "public", url));
      for (const f of ["posts", "products", "brand"]) {
        if (file.startsWith(path.join(ASSETS_DIR, f) + path.sep)) await unlink(file);
      }
    } else if (process.env.BLOB_READ_WRITE_TOKEN && url.includes("blob.vercel-storage.com")) {
      await del(url);
    }
  } catch (e) {
    console.error("Image delete error:", e.message);
  }
}
