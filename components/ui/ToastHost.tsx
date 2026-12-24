"use client";

import { useStore } from "@/lib/store";
import { AnimatePresence, motion } from "framer-motion";

export function ToastHost() {
  const { toast } = useStore();

  return (
    <div className="pointer-events-none fixed bottom-6 right-6 z-[90]">
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="border border-[#7B1FFF]/60 bg-[#121216] px-4 py-3 text-xs font-medium uppercase tracking-[0.14em] text-[#F6F4F8] shadow-[0_0_28px_rgba(123,31,255,0.28)]"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
