"use client";

import { useState } from "react";
import { Star } from "lucide-react";
import { useStore } from "@/lib/store";

export default function AdminReviewsPage() {
  const { reviews, moderateReview } = useStore();
  const [replyMap, setReplyMap] = useState<Record<string, string>>({});

  return (
    <div className="space-y-6">
      <h1 className="font-display text-4xl text-white sm:text-5xl">REVIEWS</h1>
      <div className="space-y-4">
        {reviews.map((rev) => (
          <div
            key={rev.id}
            className="border border-black/10 bg-[#F6F4F8] p-5 text-[#0A0A0B]"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="flex text-[#7B1FFF]">
                    {Array.from({ length: rev.rating }).map((_, i) => (
                      <Star key={i} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </span>
                  <span className="text-xs font-bold">{rev.productName}</span>
                </div>
                <p className="mt-1 text-sm font-bold">{rev.title}</p>
                <p className="text-xs text-[#0A0A0B]/80">{rev.body}</p>
                <p className="mt-1 text-[11px] text-[#8A8A93]">
                  By {rev.customerName}
                </p>
              </div>
              <span
                className={`px-2.5 py-1 text-[10px] font-bold uppercase ${
                  rev.status === "approved"
                    ? "bg-[#7B1FFF] text-white"
                    : rev.status === "hidden"
                    ? "bg-black/15 text-[#0A0A0B]"
                    : "bg-amber-200 text-amber-900"
                }`}
              >
                {rev.status}
              </span>
            </div>

            <div className="mt-4 flex flex-col gap-2 border-t border-black/10 pt-3 sm:flex-row sm:flex-wrap sm:items-center">
              <input
                value={replyMap[rev.id] ?? rev.adminReply ?? ""}
                onChange={(e) =>
                  setReplyMap((prev) => ({ ...prev, [rev.id]: e.target.value }))
                }
                placeholder="Write public HINC reply..."
                className="h-11 w-full flex-1 border border-black/15 bg-white px-3 text-base sm:h-9 sm:min-w-[240px] sm:text-xs"
              />
              <div className="grid grid-cols-2 gap-2 sm:flex">
                <button
                  type="button"
                  onClick={() =>
                    moderateReview(rev.id, "approved", replyMap[rev.id] ?? rev.adminReply)
                  }
                  className="h-11 bg-[#7B1FFF] px-4 text-xs font-bold uppercase text-white sm:h-9"
                >
                  Approve
                </button>
                <button
                  type="button"
                  onClick={() =>
                    moderateReview(rev.id, "hidden", replyMap[rev.id] ?? rev.adminReply)
                  }
                  className="h-11 border border-[#0A0A0B] px-4 text-xs font-bold uppercase sm:h-9"
                >
                  Hide
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
