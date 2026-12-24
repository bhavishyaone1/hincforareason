"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatShortDate } from "@/lib/utils";

export default function AdminJournalPage() {
  const { articles, addArticle, updateArticle, deleteArticle } = useStore();
  const [title, setTitle] = useState("");
  const [tag, setTag] = useState("LOOKBOOK");
  const [excerpt, setExcerpt] = useState("");
  const [body, setBody] = useState("");

  const handlePublish = (published: boolean) => {
    if (!title.trim() || !body.trim()) return;
    addArticle({
      title: title.trim(),
      tag: tag.trim().toUpperCase(),
      excerpt: excerpt.trim() || body.slice(0, 120),
      body: body.trim(),
      coverUrl: "/images/editorial-studio.jpg",
      author: "HINC Studio",
      readTime: "4 min read",
      published,
    });
    setTitle("");
    setExcerpt("");
    setBody("");
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl text-white sm:text-5xl">JOURNAL</h1>

      <div className="space-y-4 border border-black/10 bg-[#F6F4F8] p-6 text-[#0A0A0B]">
        <h2 className="font-display text-2xl">WRITE ARTICLE</h2>
        <div className="grid gap-3 md:grid-cols-3">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Article headline"
            className="h-10 border border-black/15 bg-white px-3 text-sm md:col-span-2"
          />
          <input
            value={tag}
            onChange={(e) => setTag(e.target.value)}
            placeholder="Tag (LOOKBOOK, LAB)"
            className="h-10 border border-black/15 bg-white px-3 text-sm uppercase"
          />
        </div>
        <input
          value={excerpt}
          onChange={(e) => setExcerpt(e.target.value)}
          placeholder="Short excerpt for cards & SEO"
          className="h-10 w-full border border-black/15 bg-white px-3 text-sm"
        />
        <textarea
          rows={5}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          placeholder="Write article paragraphs separated by blank lines..."
          className="w-full border border-black/15 bg-white p-3 text-sm"
        />
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => handlePublish(true)}
            className="inline-flex h-10 items-center gap-2 bg-[#7B1FFF] px-5 text-xs font-bold uppercase text-white"
          >
            <Plus className="h-4 w-4" /> Publish Article
          </button>
          <button
            type="button"
            onClick={() => handlePublish(false)}
            className="h-10 border border-[#0A0A0B] bg-white px-5 text-xs font-bold uppercase"
          >
            Save Draft
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {articles.map((art) => (
          <div
            key={art.id}
            className="flex flex-col border border-black/10 bg-[#F6F4F8] text-[#0A0A0B]"
          >
            <img
              src={art.coverUrl}
              alt={art.title}
              className="h-36 w-full object-cover"
            />
            <div className="flex flex-1 flex-col justify-between p-4">
              <div>
                <p className="text-[10px] font-bold uppercase text-[#7B1FFF]">
                  {art.tag} · {formatShortDate(art.publishedAt)}
                </p>
                <h3 className="font-display mt-1 text-2xl">{art.title}</h3>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-black/10 pt-3">
                <button
                  type="button"
                  onClick={() =>
                    updateArticle(art.id, { published: !art.published })
                  }
                  className={`px-2.5 py-1 text-[10px] font-bold uppercase ${
                    art.published ? "bg-[#7B1FFF] text-white" : "bg-black/10"
                  }`}
                >
                  {art.published ? "Published" : "Draft"}
                </button>
                <button
                  type="button"
                  onClick={() => deleteArticle(art.id)}
                  className="text-[#0A0A0B]/60 hover:text-red-600"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
