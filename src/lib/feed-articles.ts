/**
 * Pemilihan artikel untuk RSS /feed.xml.
 *
 * getArticles() mengembalikan urutan katalog (field `order`), bukan urutan
 * terbit — jadi feed wajib mengurutkan sendiri sebelum memotong 20 item,
 * kalau tidak artikel terbaru kalah oleh artikel lama yang order-nya kecil.
 */

export interface FeedArticleLike {
  slug?: string;
  published: boolean;
  publishAt?: string | null;
  createdAt?: string | null;
  updatedAt?: string | null;
}

function validTime(value?: string | null): number {
  if (!value) return Number.NaN;
  const t = new Date(value).getTime();
  return Number.isFinite(t) ? t : Number.NaN;
}

/** Tanggal terbit artikel: publishAt bila ada, selain itu createdAt. */
export function feedArticleDate(article: FeedArticleLike): Date | null {
  const t = validTime(article.publishAt) || validTime(article.createdAt);
  return Number.isFinite(t) ? new Date(t) : null;
}

/**
 * Artikel terbit (bukan terjadwal masa depan), terbaru dulu berdasarkan
 * publishAt || createdAt, lalu dipotong `limit`. Tanggal sama diurutkan
 * updatedAt terbaru, lalu slug agar hasilnya deterministik.
 */
export function selectFeedArticles<T extends FeedArticleLike>(
  articles: T[],
  limit = 20,
  now: Date = new Date()
): T[] {
  return articles
    .filter((a) => {
      if (!a.published) return false;
      const publishAt = validTime(a.publishAt);
      return !Number.isFinite(publishAt) || publishAt <= now.getTime();
    })
    .sort((a, b) => {
      const byDate =
        (feedArticleDate(b)?.getTime() ?? 0) - (feedArticleDate(a)?.getTime() ?? 0);
      if (byDate !== 0) return byDate;
      const byUpdated = (validTime(b.updatedAt) || 0) - (validTime(a.updatedAt) || 0);
      if (byUpdated !== 0) return byUpdated;
      return (a.slug ?? "").localeCompare(b.slug ?? "");
    })
    .slice(0, limit);
}

/** lastBuildDate channel: updatedAt/publish terbaru di antara item feed. */
export function feedLastBuildDate(articles: FeedArticleLike[]): Date {
  const latest = articles.reduce((max, a) => {
    const t = Math.max(
      validTime(a.updatedAt) || 0,
      feedArticleDate(a)?.getTime() ?? 0
    );
    return t > max ? t : max;
  }, 0);
  return new Date(latest || "2026-01-01T00:00:00Z");
}
