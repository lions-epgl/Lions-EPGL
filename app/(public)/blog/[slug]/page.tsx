import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Calendar, Share2, Tag, User } from "lucide-react";
import { FacebookIcon, LinkedinIcon } from "@/frontend/components/SocialIcons";
import { getBlogBySlug } from "@/backend/services/publicDataService";
import { sanitizeRichText } from "@/backend/utils/sanitize";
import { getEnv } from "@/config/env";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { blog } = await getBlogBySlug(slug);
  if (!blog) return { title: "Article Not Found" };
  return {
    title: blog.seoTitle || blog.title,
    description: blog.seoDescription || blog.shortDescription,
    openGraph: {
      title: blog.seoTitle || blog.title,
      description: blog.seoDescription || blog.shortDescription,
      images: blog.featuredImageUrl ? [blog.featuredImageUrl] : undefined,
      type: "article",
    },
  };
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { blog, related } = await getBlogBySlug(slug);

  if (!blog) {
    notFound();
  }

  const { siteUrl } = getEnv();
  const shareUrl = `${siteUrl}/blog/${blog.slug}`;

  return (
    <div className="bg-white min-h-screen">
      <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 font-bold text-emerald-800">
              <Tag className="h-3.5 w-3.5" />
              {blog.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <User className="h-3.5 w-3.5" />
              {blog.author}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {blog.publishedAt || blog.createdAt
                ? new Date(
                    blog.publishedAt || blog.createdAt!
                  ).toLocaleDateString()
                : "—"}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 leading-tight">
            {blog.title}
          </h1>
          <p className="text-base text-slate-600">{blog.shortDescription}</p>
        </div>

        <div className="rounded-2xl overflow-hidden border border-slate-200 aspect-[16/9] bg-slate-50">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={blog.featuredImageUrl}
            alt={blog.title}
            className="h-full w-full object-cover"
          />
        </div>

        <div
          className="rich-content pt-2"
          dangerouslySetInnerHTML={{
            __html: sanitizeRichText(blog.contentHtml),
          }}
        />

        {/* Social Sharing */}
        <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase text-slate-600">
            <Share2 className="h-4 w-4 text-emerald-700" />
            Share Article
          </span>
          <div className="flex items-center gap-2">
            <a
              href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
                shareUrl
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-emerald-700 hover:text-white"
            >
              <FacebookIcon className="h-3.5 w-3.5" />
              Facebook
            </a>
            <a
              href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
                shareUrl
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-xs font-bold text-slate-700 hover:bg-emerald-700 hover:text-white"
            >
              <LinkedinIcon className="h-3.5 w-3.5" />
              LinkedIn
            </a>
          </div>
        </div>
      </article>

      {/* Related Blogs */}
      {related.length > 0 && (
        <section className="bg-slate-50 border-t border-slate-200 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <h2 className="text-2xl font-extrabold text-slate-900">
              Related Engineering Articles
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((r) => (
                <Link
                  key={r._id}
                  href={`/blog/${r.slug}`}
                  className="rounded-2xl bg-white border border-slate-200 p-4 hover:border-emerald-500 transition-colors space-y-2"
                >
                  <p className="text-xs font-bold text-emerald-700">
                    {r.category}
                  </p>
                  <h3 className="font-bold text-slate-900 line-clamp-2">
                    {r.title}
                  </h3>
                  <p className="text-xs text-slate-600 line-clamp-2">
                    {r.shortDescription}
                  </p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
