"use client";

import { useState } from "react";
import { useStore } from "@/lib/store";
import { OwnerGate } from "@/components/admin/OwnerGate";

export default function AdminContentPage() {
  const { siteContent, updateSiteContent } = useStore();
  const [form, setForm] = useState(siteContent);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSiteContent(form);
  };

  return (
    <OwnerGate section="Site Content">
      <div className="space-y-6">
        <h1 className="font-display text-4xl text-white sm:text-5xl">
          SITE CONTENT
        </h1>

        <form
          onSubmit={handleSave}
          className="max-w-3xl space-y-5 border border-black/10 bg-[#F6F4F8] p-6 text-[#0A0A0B]"
        >
          <div>
            <label className="text-xs font-bold uppercase text-[#8A8A93]">
              Announcement Bar / Marquee Text
            </label>
            <input
              value={form.announcementBar}
              onChange={(e) =>
                setForm({
                  ...form,
                  announcementBar: e.target.value,
                  marqueeText: e.target.value,
                })
              }
              className="mt-1 h-10 w-full border border-black/15 bg-white px-3 text-sm"
            />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-bold uppercase text-[#8A8A93]">
                Hero Eyebrow
              </label>
              <input
                value={form.heroEyebrow}
                onChange={(e) => setForm({ ...form, heroEyebrow: e.target.value })}
                className="mt-1 h-10 w-full border border-black/15 bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-[#8A8A93]">
                Hero Wordmark
              </label>
              <input
                value={form.heroWordmark}
                onChange={(e) => setForm({ ...form, heroWordmark: e.target.value })}
                className="mt-1 h-10 w-full border border-black/15 bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-[#8A8A93]">
                Hero Tagline
              </label>
              <input
                value={form.heroTagline}
                onChange={(e) => setForm({ ...form, heroTagline: e.target.value })}
                className="mt-1 h-10 w-full border border-black/15 bg-white px-3 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-[#8A8A93]">
                Primary CTA Button
              </label>
              <input
                value={form.heroCta}
                onChange={(e) => setForm({ ...form, heroCta: e.target.value })}
                className="mt-1 h-10 w-full border border-black/15 bg-white px-3 text-sm"
              />
            </div>
          </div>
          <button
            type="submit"
            className="h-11 bg-[#7B1FFF] px-7 text-xs font-bold uppercase tracking-[0.16em] text-white"
          >
            Save Changes to Storefront
          </button>
        </form>
      </div>
    </OwnerGate>
  );
}
