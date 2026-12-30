"use client";

import Link from "next/link";
import { use, useMemo } from "react";
import { ArrowLeft } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatShortDate } from "@/lib/utils";

export default function ArticleDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = use(params);
  const { articles } = useStore();
  const article = useMemo(
    () => articles.find((a) => a.slug === slug) ?? null,
    [articles, slug]
  );

  if (!article) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-[#B65CFF]">
          404 · Story Not Found
        </p>
        <h1 className="font-display mt-3 text-5xl text-white">
          ARTICLE UNAVAILABLE
        </h1>
        <p className="mt-3 text-sm text-[#8A8A93]">
          This journal entry may have been moved or removed.
        </p>
        <Link
          href="/journal"
          className="mt-7 inline-block bg-[#7B1FFF] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#B65CFF]"
        >
          Back to Journal
        </Link>
      </div>
    );
  }

  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-8 sm:py-16">
      <Link
        href="/journal"
        className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-[#B65CFF] hover:text-white"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Back to Journal
      </Link>

      <div className="mt-8">
        <span className="text-[11px] font-bold uppercase tracking-[0.22em] text-[#B65CFF]">
          {article.tag} · {article.readTime}
        </span>
        <h1 className="font-display mt-3 text-4xl leading-[0.92] text-white sm:text-6xl">
          {article.title}
        </h1>
        <p className="mt-4 text-xs uppercase tracking-[0.14em] text-[#8A8A93]">
          By {article.author} · {formatShortDate(article.publishedAt)}
        </p>
      </div>

      <div className="mt-8 overflow-hidden border border-white/10">
        <img
          src={article.coverUrl}
          alt={article.title}
          className="aspect-[16/9] w-full object-cover"
        />
      </div>

      <div className="mt-10 space-y-6 text-base leading-[1.85] text-[#F6F4F8]/88 sm:text-lg">
        {article.body.split("\n\n").map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>

      <div className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-8">
        <p className="text-xs uppercase tracking-[0.16em] text-[#8A8A93]">
          Shop the silhouettes featured in this story
        </p>
        <Link
          href="/shop"
          className="bg-[#7B1FFF] px-6 py-3 text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#B65CFF]"
        >
          Shop Drop 01
        </Link>
      </div>
    </article>
  );
}
