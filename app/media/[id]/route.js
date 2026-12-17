import { getMedia } from "@/lib/media";

// Serves an uploaded image from the database. The id never changes content, so it can be cached for a year.
export async function GET(_request, { params }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id) || id < 1) return new Response("Not found", { status: 404 });
  const media = await getMedia(id);
  if (!media) return new Response("Not found", { status: 404 });
  return new Response(media.data, {
    headers: {
      "Content-Type": media.content_type,
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
