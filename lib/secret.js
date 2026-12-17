import "server-only";
import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";

// Encrypts secrets (like the SMTP password) before they are stored in the database.
// The key is derived from SESSION_SECRET, so keep that value stable.
function key() {
  const s = process.env.SESSION_SECRET;
  if (!s || s.length < 16) throw new Error("SESSION_SECRET is not set (minimum 16 characters)");
  return createHash("sha256").update(`settings-secret:${s}`).digest();
}

export function encryptSecret(plain) {
  if (!plain) return "";
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const data = Buffer.concat([cipher.update(String(plain), "utf8"), cipher.final()]);
  return ["enc", "v1", iv.toString("base64"), cipher.getAuthTag().toString("base64"), data.toString("base64")].join(":");
}

// Returns "" when the value is empty or cannot be decrypted (e.g. SESSION_SECRET changed)
export function decryptSecret(stored) {
  if (!stored) return "";
  try {
    const [tag, v, iv, auth, data] = String(stored).split(":");
    if (tag !== "enc" || v !== "v1") return "";
    const d = createDecipheriv("aes-256-gcm", key(), Buffer.from(iv, "base64"));
    d.setAuthTag(Buffer.from(auth, "base64"));
    return Buffer.concat([d.update(Buffer.from(data, "base64")), d.final()]).toString("utf8");
  } catch {
    return "";
  }
}
