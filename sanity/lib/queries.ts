import { groq } from "next-sanity";

export const postListQuery = groq`
  *[_type == "post" && defined(slug.current)] | order(publishedAt desc) {
    title,
    "slug": slug.current,
    excerpt,
    mainImage,
    publishedAt,
    "authorName": author->name,
    "categories": categories[]->title
  }
`;

export const postSlugsQuery = groq`
  *[_type == "post" && defined(slug.current)][].slug.current
`;

export const sitemapPostsQuery = groq`
  *[_type == "post" && defined(slug.current) && noIndex != true] {
    "slug": slug.current,
    publishedAt,
    "updatedAt": _updatedAt
  }
`;

export const feedPostsQuery = groq`
  *[_type == "post" && defined(slug.current) && noIndex != true] | order(coalesce(publishedAt, _createdAt) desc)[0...30] {
    "slug": slug.current,
    title,
    excerpt,
    publishedAt,
    _createdAt,
    "authorName": author->name
  }
`;

export const postBySlugQuery = groq`
  *[_type == "post" && slug.current == $slug][0]{
    title,
    excerpt,
    mainImage,
    body,
    publishedAt,
    _createdAt,
    _updatedAt,
    metaTitle,
    metaDescription,
    noIndex,
    "authorName": author->name,
    "categories": categories[]->title,
    "tags": tags[]->title
  }
`;
