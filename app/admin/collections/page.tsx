"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { useStore } from "@/lib/store";
import { formatShortDate, slugify } from "@/lib/utils";

export default function AdminCollectionsPage() {
  const { collections, addCollection, updateCollection } = useStore();
  const [title, setTitle] = useState("");
  const [dropNumber, setDropNumber] = useState("DROP 03");
  const [launchAt, setLaunchAt] = useState("2027-01-15T18:00");
  const [description, setDescription] = useState("");

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addCollection({
      slug: slugify(title),
      title: title.trim().toUpperCase(),
      subtitle: "SCHEDULED RELEASE",
      description: description.trim() || "Upcoming limited drop from HINC.",
      bannerUrl: "/images/editorial-lookbook-2.jpg",
      dropNumber: dropNumber.trim(),
      launchAt: new Date(launchAt).toISOString(),
      isFeatured: true,
      status: "upcoming",
    });
    setTitle("");
    setDescription("");
  };

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl text-white sm:text-5xl">
        COLLECTIONS &amp; DROPS
      </h1>

      <form
        onSubmit={handleAdd}
        className="grid gap-4 border border-black/10 bg-[#F6F4F8] p-6 text-[#0A0A0B] md:grid-cols-4"
      >
        <input
          required
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Drop title"
          className="h-10 border border-black/15 bg-white px-3 text-sm"
        />
        <input
          value={dropNumber}
          onChange={(e) => setDropNumber(e.target.value)}
          placeholder="DROP 03"
          className="h-10 border border-black/15 bg-white px-3 text-sm"
        />
        <input
          type="datetime-local"
          value={launchAt}
          onChange={(e) => setLaunchAt(e.target.value)}
          className="h-10 border border-black/15 bg-white px-3 text-sm"
        />
        <button
          type="submit"
          className="inline-flex h-10 items-center justify-center gap-2 bg-[#7B1FFF] px-4 text-xs font-bold uppercase tracking-[0.16em] text-white"
        >
          <Plus className="h-4 w-4" /> Schedule Drop
        </button>
        <input
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short teaser description"
          className="h-10 border border-black/15 bg-white px-3 text-sm md:col-span-4"
        />
      </form>

      <div className="grid gap-5 md:grid-cols-3">
        {collections.map((col) => (
          <div
            key={col.id}
            className="flex flex-col border border-black/10 bg-[#F6F4F8] text-[#0A0A0B]"
          >
            <img
              src={col.bannerUrl}
              alt={col.title}
              className="h-40 w-full object-cover"
            />
            <div className="flex flex-1 flex-col justify-between p-5">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-[#7B1FFF]">
                  {col.dropNumber} · {formatShortDate(col.launchAt)}
                </span>
                <h2 className="font-display mt-1 text-2xl">{col.title}</h2>
                <p className="mt-2 text-xs text-[#8A8A93]">{col.description}</p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-black/10 pt-3">
                <span className="text-xs font-bold uppercase">{col.status}</span>
                <button
                  type="button"
                  onClick={() =>
                    updateCollection(col.id, {
                      status: col.status === "live" ? "upcoming" : "live",
                    })
                  }
                  className="text-xs font-bold uppercase text-[#7B1FFF] hover:underline"
                >
                  Toggle {col.status === "live" ? "Upcoming" : "Live"}
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
