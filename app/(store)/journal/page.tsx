"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatShortDate } from "@/lib/utils";

export default function JournalPage() {
  const { articles } = useStore();
  const published = articles.filter((a) => a.published);

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-12 sm:px-8 sm:py-16">
      <div className="border-b border-white/10 pb-10">
        <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#B65CFF]">
          Editorial &amp; Lookbooks
        </p>
        <h1 className="font-display mt-2 text-5xl text-[#F6F4F8] sm:text-7xl">
          JOURNAL
        </h1>
        <p className="mt-3 max-w-xl text-sm text-[#8A8A93]">
          Behind-the-scenes studio logs, drop lookbooks, and material notes from the people building HINC.
        </p>
      </div>

      <div className="mt-12 grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {published.map((art) => (
          <Link
            key={art.id}
            href={`/journal/${art.slug}`}
            data-cursor="READ"
            className="group flex flex-col border border-white/10 bg-[#121216] transition-colors hover:border-[#7B1FFF]"
          >
            <div className="aspect-[16/10] w-full overflow-hidden">
              <img
                src={art.coverUrl}
                alt={art.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </div>
            <div className="flex flex-1 flex-col justify-between p-6">
              <div>
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.16em]">
                  <span className="text-[#B65CFF]">{art.tag}</span>
                  <span className="text-[#8A8A93]">{art.readTime}</span>
                </div>
                <h2 className="font-display mt-3 text-3xl text-white group-hover:text-[#B65CFF]">
                  {art.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[#8A8A93]">
                  {art.excerpt}
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-xs">
                <span className="text-[#8A8A93]">
                  {art.author} · {formatShortDate(art.publishedAt)}
                </span>
                <span className="inline-flex items-center gap-1 font-bold uppercase tracking-[0.12em] text-white">
                  Read <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
