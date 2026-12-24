"use client";

import { useEffect } from "react";

export default function RouteError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  const isDev = process.env.NODE_ENV !== "production";

  useEffect(() => {
    void error;
  }, [error]);

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-[#0A0A0B] px-6 text-center text-[#F6F4F8]">
      <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-[#B65CFF]">
        Temporary Issue
      </p>
      <h1 className="font-display mt-3 text-5xl sm:text-6xl">
        SOMETHING INTERRUPTED
      </h1>
      <p className="mt-3 max-w-md text-sm text-[#8A8A93]">
        If a new build was just deployed, your browser may be holding an older cached page. Refresh once to load the latest version.
      </p>
      {isDev && error?.message ? (
        <p className="mt-3 max-w-lg border border-white/10 bg-[#121216] px-3 py-2 font-mono text-[11px] text-[#B65CFF]">
          {error.message}
        </p>
      ) : error?.digest ? (
        <p className="mt-3 font-mono text-[11px] text-[#8A8A93]">
          Ref: {error.digest}
        </p>
      ) : null}
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="h-12 bg-[#7B1FFF] px-7 text-xs font-bold uppercase tracking-[0.18em] text-white hover:bg-[#B65CFF]"
        >
          Reload Page
        </button>
        <button
          type="button"
          onClick={() => reset()}
          className="h-12 border border-white/20 px-7 text-xs font-bold uppercase tracking-[0.18em] text-white hover:border-white"
        >
          Try Again
        </button>
      </div>
    </div>
  );
}
