"use client";

import { ShieldAlert } from "lucide-react";
import { useStore } from "@/lib/store";

export function OwnerGate({
  section,
  children,
}: {
  section: string;
  children: React.ReactNode;
}) {
  const { adminSession } = useStore();

  if (adminSession?.role !== "owner") {
    return (
      <div className="mx-auto max-w-xl border border-black/10 bg-[#F6F4F8] p-10 text-center text-[#0A0A0B]">
        <ShieldAlert className="mx-auto h-10 w-10 text-[#7B1FFF]" />
        <h1 className="font-display mt-4 text-3xl">OWNER ACCESS REQUIRED</h1>
        <p className="mt-2 text-sm text-[#8A8A93]">
          Your current role (<strong>{adminSession?.role?.toUpperCase() ?? "STAFF"}</strong>) cannot access <strong>{section}</strong>. Contact a HINC Owner account to modify sensitive store settings, site content, or staff access.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
