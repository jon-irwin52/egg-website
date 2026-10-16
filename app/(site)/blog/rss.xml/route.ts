import { client } from "../../../../sanity/lib/client";
import { feedPostsQuery } from "../../../../sanity/lib/queries";

// RSS feed of published posts, newest first. LinkedIn's company-page RSS
// auto-posting reads this; each item links to the article, whose og: tags
// build the LinkedIn preview. The Sanity client has no token, so only
// published posts are visible here (never drafts).
export const revalidate = 300;

const SITE_URL = "https://www.emgrowthgroup.com";
const SITE_NAME = "EM Growth Group";

type FeedPost = {
  slug: string;
  title: string;
  excerpt: string | null;
  publishedAt: string | null;
  _createdAt: string;
  authorName: string | null;
};

function escapeXml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

export async function GET() {
  const posts = await client.fetch<FeedPost[]>(feedPostsQuery).catch(() => []);

  const items = posts
    .map((post) => {
      const url = `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`;
      const date = new Date(post.publishedAt || post._createdAt);
      return `
    <item>
      <title>${escapeXml(post.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <pubDate>${date.toUTCString()}</pubDate>
      ${post.authorName ? `<dc:creator>${escapeXml(post.authorName)}</dc:creator>` : ""}
      <description>${escapeXml(post.excerpt || "")}</description>
    </item>`;
    })
    .join("");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom" xmlns:dc="http://purl.org/dc/elements/1.1/">
  <channel>
    <title>${SITE_NAME} Blog</title>
    <link>${SITE_URL}/blog</link>
    <description>Insights on revenue growth, digital marketing, AI automation, and revenue operations from ${SITE_NAME}.</description>
    <language>en-us</language>
    <lastBuildDate>${new Date().toUTCString()}</lastBuildDate>
    <atom:link href="${SITE_URL}/blog/rss.xml" rel="self" type="application/rss+xml" />${items}
  </channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
}
