import { PortableText, type PortableTextBlock } from "@portabletext/react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import type { Image as SanityImage } from "sanity";

import { client } from "../../../../sanity/lib/client";
import { urlForImage } from "../../../../sanity/lib/image";
import { postBySlugQuery, postSlugsQuery } from "../../../../sanity/lib/queries";
import { Nav } from "../../Nav";

export const revalidate = 60;

interface PostDetail {
  title: string;
  excerpt?: string;
  mainImage?: SanityImage;
  body?: PortableTextBlock[];
  publishedAt?: string;
  _createdAt?: string;
  _updatedAt?: string;
  metaTitle?: string;
  metaDescription?: string;
  noIndex?: boolean;
  authorName?: string;
  categories?: string[];
  tags?: string[];
}

export async function generateStaticParams() {
  const slugs = await client.fetch<string[]>(postSlugsQuery);
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await client.fetch<PostDetail | null>(postBySlugQuery, { slug });
  if (!post) return {};

  // Each article sets its own share tags. LinkedIn (and other networks)
  // build the link preview from the og: tags.
  const SITE_URL = "https://www.emgrowthgroup.com";
  const SITE_NAME = "EM Growth Group";
  const title = post.metaTitle || post.title;
  const description =
    post.metaDescription || post.excerpt || `Insights from ${SITE_NAME}.`;
  const url = `${SITE_URL}/blog/${encodeURIComponent(slug)}`;
  // 1200x630 is the size LinkedIn, Facebook and X all show full width.
  const image = post.mainImage
    ? {
        url: urlForImage(post.mainImage).width(1200).height(630).fit("crop").url(),
        width: 1200,
        height: 630,
        alt: (post.mainImage as { alt?: string }).alt || post.title,
      }
    : undefined;

  return {
    title,
    description,
    robots: post.noIndex ? { index: false, follow: false } : undefined,
    alternates: {
      canonical: url,
      types: { "application/rss+xml": `${SITE_URL}/blog/rss.xml` },
    },
    openGraph: {
      type: "article",
      url,
      siteName: SITE_NAME,
      title,
      description,
      ...(image ? { images: [image] } : {}),
      publishedTime: post.publishedAt || post._createdAt,
      modifiedTime: post._updatedAt,
    },
    twitter: {
      card: image ? "summary_large_image" : "summary",
      title,
      description,
      ...(image ? { images: [image.url] } : {}),
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await client.fetch<PostDetail | null>(postBySlugQuery, { slug });

  if (!post) notFound();

  return (
    <>
      <Nav />
      <article className="wrap post-detail">
        <div className="meta">
          {[post.authorName, post.categories?.join(", ")].filter(Boolean).join(" · ")}
        </div>
        <h1>{post.title}</h1>
        {post.mainImage && (
          <img src={urlForImage(post.mainImage).width(1200).height(675).url()} alt="" />
        )}
        <div className="body">
          {post.body && <PortableText value={post.body} />}
        </div>
      </article>
    </>
  );
}
