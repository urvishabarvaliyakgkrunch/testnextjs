"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { logActivity } from "@/lib/activity";
import { resolveImage, removeImage } from "@/lib/upload";
import { createPost, updatePost, deletePost, getPostById } from "@/lib/posts";
import { createProduct, updateProduct, deleteProduct, getProduct } from "@/lib/products";
import { saveSettings, getSettings } from "@/lib/settings";
import { setFulfillment } from "@/lib/orders";
import { encryptSecret } from "@/lib/secret";
import { sendTestMail } from "@/lib/mail";
import { getStripe } from "@/lib/stripe";

const str = (fd, k, max) => String(fd.get(k) || "").trim().slice(0, max);

// ---------- Posts ----------
export async function savePost(prevState, formData) {
  const me = await requireAdmin();
  const id = Number(formData.get("id")) || 0;
  const existing = id ? await getPostById(id) : null;
  if (id && !existing) return { error: "Post not found." };

  const values = {
    title: str(formData, "title", 200),
    excerpt: str(formData, "excerpt", 300),
    content: str(formData, "content", 50000),
    status: formData.get("status") === "published" ? "published" : "draft",
  };
  if (!values.title) return { error: "Title is required.", values };

  const img = await resolveImage(formData, "posts");
  if (img.error) return { error: img.error, values: { ...values, imagePath: str(formData, "imagePath", 500) } };
  const imageUrl = img.url;

  if (existing) await updatePost(id, { ...values, imageUrl });
  else await createPost({ ...values, imageUrl });
  if (existing?.image_url && existing.image_url !== imageUrl) await removeImage(existing.image_url);

  await logActivity(me.email, existing ? "post.update" : "post.create", values.title);
  revalidatePath("/blog", "layout");
  revalidatePath("/admin/posts");
  redirect("/admin/posts");
}

export async function removePost(formData) {
  const me = await requireAdmin();
  const id = Number(formData.get("id"));
  const post = Number.isInteger(id) ? await getPostById(id) : null;
  if (post) {
    await deletePost(id);
    await removeImage(post.image_url);
    await logActivity(me.email, "post.delete", post.title);
  }
  revalidatePath("/blog", "layout");
  revalidatePath("/admin/posts");
}

// ---------- Products ----------
export async function saveProduct(prevState, formData) {
  const me = await requireAdmin();
  const id = Number(formData.get("id")) || 0;
  const existing = id ? await getProduct(id) : null;
  if (id && !existing) return { error: "Product not found." };

  const price = Number(formData.get("price"));
  const stock = Number(formData.get("stock"));
  const values = {
    name: str(formData, "name", 200),
    description: str(formData, "description", 5000),
    price: Number.isFinite(price) ? price : NaN,
    stock: Number.isFinite(stock) ? stock : NaN,
    active: formData.get("active") === "on",
  };
  if (!values.name) return { error: "Name is required.", values };
  if (!(values.price >= 0 && values.price <= 9999999)) return { error: "Enter a valid price.", values };
  if (!Number.isInteger(values.stock) || values.stock < 0) return { error: "Stock must be a whole number (0 or more).", values };

  const img = await resolveImage(formData, "products");
  if (img.error) return { error: img.error, values: { ...values, imagePath: str(formData, "imagePath", 500) } };
  const imageUrl = img.url;

  if (existing) await updateProduct(id, { ...values, imageUrl });
  else await createProduct({ ...values, imageUrl });
  if (existing?.image_url && existing.image_url !== imageUrl) await removeImage(existing.image_url);

  await logActivity(me.email, existing ? "product.update" : "product.create", values.name);
  revalidatePath("/products");
  revalidatePath("/admin/products");
  redirect("/admin/products");
}

export async function removeProduct(formData) {
  const me = await requireAdmin();
  const id = Number(formData.get("id"));
  const p = Number.isInteger(id) ? await getProduct(id) : null;
  if (p) {
    await deleteProduct(id);
    await removeImage(p.image_url);
    await logActivity(me.email, "product.delete", p.name);
  }
  revalidatePath("/products");
  revalidatePath("/admin/products");
}

// ---------- Settings ----------
const EMAIL_RE = /^\S+@\S+\.\S+$/;

export async function updateGeneral(prevState, formData) {
  const me = await requireAdmin();
  const values = {
    site_name: str(formData, "site_name", 120),
    contact_email: str(formData, "contact_email", 200),
    footer_text: str(formData, "footer_text", 300),
  };
  if (!values.site_name) return { error: "Site name is required." };
  if (values.contact_email && !EMAIL_RE.test(values.contact_email)) return { error: "Enter a valid contact email." };
  await saveSettings(values);
  await logActivity(me.email, "settings.general", "");
  revalidatePath("/", "layout");
  return { ok: "General settings saved." };
}

export async function updateBranding(prevState, formData) {
  const me = await requireAdmin();
  const img = await resolveImage(formData, "brand");
  if (img.error) return { error: img.error };
  const before = await getSettings();
  const logo = img.url || "";
  await saveSettings({ logo_url: logo });
  if (before.logo_url && before.logo_url !== logo) await removeImage(before.logo_url);
  await logActivity(me.email, "settings.logo", "");
  revalidatePath("/", "layout");
  return { ok: logo ? "Logo updated." : "Using the default logo." };
}

export async function updateEmail(prevState, formData) {
  const me = await requireAdmin();
  const host = str(formData, "smtp_host", 200);
  const port = str(formData, "smtp_port", 6) || "587";
  const user = str(formData, "smtp_user", 200);
  const mailTo = str(formData, "mail_to", 200);
  const pass = String(formData.get("smtp_pass") || "").trim().slice(0, 200);

  if (host && !/^[a-z0-9.-]+$/i.test(host)) return { error: "Enter a valid SMTP host, like smtp.gmail.com." };
  const portNum = Number(port);
  if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) return { error: "Port must be a number, like 587 or 465." };
  if (mailTo && !EMAIL_RE.test(mailTo)) return { error: "Enter a valid email for 'Send messages to'." };

  const values = { smtp_host: host, smtp_port: String(portNum), smtp_user: user, mail_to: mailTo };
  // Leave the password box empty to keep the saved one
  if (pass) values.smtp_pass = encryptSecret(pass);
  await saveSettings(values);
  await logActivity(me.email, "settings.email", host);
  revalidatePath("/admin/settings");
  return { ok: pass ? "Email settings saved (password updated)." : "Email settings saved." };
}

export async function clearEmailPassword() {
  const me = await requireAdmin();
  await saveSettings({ smtp_pass: "" });
  await logActivity(me.email, "settings.email.password_removed", "");
  revalidatePath("/admin/settings");
}

export async function testEmail() {
  const me = await requireAdmin();
  try {
    const to = await sendTestMail();
    await logActivity(me.email, "settings.email.test", "sent");
    return { ok: `Test email sent to ${to}. Check the inbox (and spam).` };
  } catch (e) {
    return { error: `Could not send: ${e.message}` };
  }
}

export async function updateStripe(prevState, formData) {
  const me = await requireAdmin();
  const secret = String(formData.get("stripe_secret_key") || "").trim().slice(0, 300);
  const webhook = String(formData.get("stripe_webhook_secret") || "").trim().slice(0, 300);
  const publishable = String(formData.get("stripe_publishable_key") || "").trim().slice(0, 300);

  if (secret && !/^(sk|rk)_(test|live)_[A-Za-z0-9]+$/.test(secret)) {
    return { error: "That does not look like a Stripe secret key. It should start with sk_test_ or sk_live_." };
  }
  if (webhook && !/^whsec_[A-Za-z0-9]+$/.test(webhook)) {
    return { error: "The webhook signing secret should start with whsec_." };
  }
  if (publishable && !/^pk_(test|live)_[A-Za-z0-9]+$/.test(publishable)) {
    return { error: "The publishable key should start with pk_test_ or pk_live_." };
  }
  if (!secret && !webhook && !publishable && formData.get("had_publishable") !== "1") return { error: "Paste a key to save. Leave a secret box empty to keep what is already saved." };

  const values = { stripe_publishable_key: publishable };
  if (secret) values.stripe_secret_key = encryptSecret(secret);
  if (webhook) values.stripe_webhook_secret = encryptSecret(webhook);
  await saveSettings(values);
  await logActivity(me.email, "settings.stripe", [secret && "secret key", webhook && "webhook secret"].filter(Boolean).join(", "));
  revalidatePath("/admin/settings");
  return { ok: "Stripe settings saved." };
}

export async function clearStripeKeys() {
  const me = await requireAdmin();
  await saveSettings({ stripe_publishable_key: "", stripe_secret_key: "", stripe_webhook_secret: "" });
  await logActivity(me.email, "settings.stripe.removed", "");
  revalidatePath("/admin/settings");
}

export async function testStripe() {
  await requireAdmin();
  try {
    const stripe = await getStripe();
    const balance = await stripe.balance.retrieve();
    return { ok: `Connected to Stripe (${balance.livemode ? "live" : "test"} mode).` };
  } catch (e) {
    return { error: `Could not connect: ${e.message}` };
  }
}

// ---------- Orders ----------
export async function updateFulfillment(formData) {
  const me = await requireAdmin();
  const id = Number(formData.get("id"));
  const value = String(formData.get("fulfillment"));
  if (!Number.isInteger(id) || !["unfulfilled", "shipped", "delivered", "cancelled"].includes(value)) return;
  await setFulfillment(id, value);
  await logActivity(me.email, "order.fulfillment", `#${1000 + id} -> ${value}`);
  revalidatePath("/admin/orders", "layout");
}
