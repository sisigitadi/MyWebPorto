import { NextResponse } from "next/server";
import { getMedia, isMediaId } from "@/lib/storage";
import { rateLimit, cleanupRateLimits } from "@/lib/rate-limit";
import { extractClientIp } from "@/lib/client-ip";
import sharp from "sharp";

const MEDIA_TRANSFORM_LIMIT = 60;
const MEDIA_TRANSFORM_WINDOW_MS = 60_000;

/**
 * Sajikan gambar dari tabel media (bytea Postgres) dengan optimasi WebP dinamis & on-the-fly resizing.
 *
 * Query Params yang didukung:
 * - `w`: Lebar target gambar (px), misal `?w=192` (dibatasi 16px - 2560px, withoutEnlargement).
 * - `q`: Kualitas kompresi (1-100), default 80.
 * - `fmt`: Format target (`webp` default, atau `avif`).
 *
 * Cache immutable: CDN/browser men-cache respons berdasarkan URL lengkap (termasuk query params).
 */
export async function GET(
  req: Request,
  ctx: { params: Promise<{ id: string }> }
) {
  const { id } = await ctx.params;

  // Id selalu UUID v4; tolak format aneh sebelum query.
  if (!isMediaId(id)) {
    return new NextResponse("Not found", { status: 404 });
  }

  const ipEarly = extractClientIp(req.headers, "unknown");
  const rlEarly = rateLimit(`media-transform:${ipEarly}`, MEDIA_TRANSFORM_LIMIT, MEDIA_TRANSFORM_WINDOW_MS);
  cleanupRateLimits();
  if (!rlEarly.allowed) {
    return new NextResponse("Too Many Requests", { status: 429 });
  }

  const row = await getMedia(id);
  if (!row) {
    return new NextResponse("Not found", { status: 404 });
  }

  // File SVG vektor tidak perlu dikompresi atau di-rasterize
  if (row.mime === "image/svg+xml") {
    return new NextResponse(new Uint8Array(row.buffer), {
      status: 200,
      headers: {
        "Content-Type": row.mime,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox",
      },
    });
  }

  const url = new URL(req.url);
  const widthParam = url.searchParams.get("w");
  const qualityParam = url.searchParams.get("q");
  const formatParam = url.searchParams.get("fmt");

  const userAgent = req.headers.get("user-agent") || "";
  const isSocialCrawler = /whatsapp|facebookexternalhit|meta-externalagent/i.test(userAgent);

  // Jika tidak meminta resize, format sudah WebP, bukan scraper medsos, dan tidak ada param quality, kirim langsung
  if (!widthParam && !qualityParam && !formatParam && !isSocialCrawler && row.mime === "image/webp") {
    return new NextResponse(new Uint8Array(row.buffer), {
      status: 200,
      headers: {
        "Content-Type": row.mime,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Vary": "User-Agent",
      },
    });
  }

  try {
    // Bucket lebar + kualitas tetap: variasi ?w=&q= bebas adalah cache-bust
    // yang memaksa transform sharp baru tiap URL (Fluid Active CPU).
    const WIDTH_BUCKETS = [192, 384, 640, 960, 1280, 1920];
    const requested = widthParam ? parseInt(widthParam, 10) || 0 : 0;
    const width = requested
      ? WIDTH_BUCKETS.find((b) => b >= requested) ?? 1920
      : undefined;
    const quality = 80;

    let pipeline = sharp(Buffer.from(row.buffer), { animated: true });

    if (width && width > 0) {
      pipeline = pipeline.resize({ width, withoutEnlargement: true });
    }

    let targetMime = "image/webp";
    let outputBuffer: Buffer;

    if (formatParam === "avif") {
      targetMime = "image/avif";
      outputBuffer = await pipeline.avif({ quality }).toBuffer();
    } else if (formatParam === "png") {
      targetMime = "image/png";
      outputBuffer = await pipeline.png().toBuffer();
    } else if (formatParam === "jpeg" || formatParam === "jpg") {
      targetMime = "image/jpeg";
      outputBuffer = await pipeline.jpeg({ quality }).toBuffer();
    } else if (isSocialCrawler) {
      targetMime = "image/jpeg";
      outputBuffer = await pipeline.jpeg({ quality }).toBuffer();
    } else {
      targetMime = "image/webp";
      outputBuffer = await pipeline.webp({ quality }).toBuffer();
    }

    return new NextResponse(new Uint8Array(outputBuffer), {
      status: 200,
      headers: {
        "Content-Type": targetMime,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Vary": "User-Agent",
      },
    });
  } catch {
    // Fallback aman ke buffer asli bila terjadi kendala saat transformasi
    return new NextResponse(new Uint8Array(row.buffer), {
      status: 200,
      headers: {
        "Content-Type": row.mime,
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
        "Vary": "User-Agent",
      },
    });
  }
}
