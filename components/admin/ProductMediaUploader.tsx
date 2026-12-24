"use client";

import { useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Camera,
  Link2,
  Star,
  Trash2,
  Upload,
} from "lucide-react";
import type { ProductImage } from "@/lib/types";
import { isSafeAssetUrl } from "@/lib/security";

const STUDIO_PRESETS: Array<{ label: string; url: string }> = [
  { label: "Hoodie", url: "/images/product-heavy-hoodie.jpg" },
  { label: "Hoodie Back", url: "/images/product-heavy-hoodie-back.jpg" },
  { label: "Tee", url: "/images/product-oversized-tee.jpg" },
  { label: "Cargos", url: "/images/product-cargo-pants.jpg" },
  { label: "Runner", url: "/images/product-runner-sneaker.jpg" },
  { label: "Bomber", url: "/images/product-bomber-jacket.jpg" },
  { label: "High-Top", url: "/images/product-high-top.jpg" },
  { label: "Lookbook", url: "/images/editorial-lookbook-1.jpg" },
];

const MAX_IMAGES = 6;
const MAX_RAW_FILE_BYTES = 12 * 1024 * 1024; // 12 MB raw before compression

/**
 * Compresses phone/camera photos on the client via Canvas so large shots
 * stay sharp (up to 1000px) while remaining fast & small (~80–180 KB).
 */
function compressImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Could not read file."));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("Invalid image file."));
      img.onload = () => {
        const maxSide = 1000;
        let { width, height } = img;
        if (width > maxSide || height > maxSide) {
          if (width >= height) {
            height = Math.round((height * maxSide) / width);
            width = maxSide;
          } else {
            width = Math.round((width * maxSide) / height);
            height = maxSide;
          }
        }
        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas unavailable."));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL("image/jpeg", 0.82);
        resolve(compressed);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

interface ProductMediaUploaderProps {
  images: ProductImage[];
  productName?: string;
  onChange: (next: ProductImage[]) => void;
  onError?: (msg: string) => void;
  compact?: boolean;
}

export function ProductMediaUploader({
  images,
  productName = "HINC Product",
  onChange,
  onError,
  compact = false,
}: ProductMediaUploaderProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [urlOpen, setUrlOpen] = useState(false);
  const [urlInput, setUrlInput] = useState("");
  const [showPresets, setShowPresets] = useState(false);

  const reportError = (msg: string) => {
    if (onError) onError(msg);
  };

  const handleFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    const remaining = MAX_IMAGES - images.length;
    if (remaining <= 0) {
      reportError(`Maximum ${MAX_IMAGES} photos per product.`);
      return;
    }

    const validFiles = Array.from(fileList).slice(0, remaining);
    setProcessing(true);
    const added: ProductImage[] = [];

    for (const file of validFiles) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        reportError("Only JPG, PNG, or WebP images are supported.");
        continue;
      }
      if (file.size > MAX_RAW_FILE_BYTES) {
        reportError(`"${file.name}" is larger than 12 MB.`);
        continue;
      }
      try {
        const dataUrl = await compressImageFile(file);
        added.push({
          id: `img-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
          url: dataUrl,
          alt: `${productName} photo ${images.length + added.length + 1}`,
        });
      } catch {
        reportError(`Could not process "${file.name}".`);
      }
    }

    setProcessing(false);
    if (added.length > 0) {
      onChange([...images, ...added]);
    }
    if (fileInputRef.current) fileInputRef.current.value = "";
    if (cameraInputRef.current) cameraInputRef.current.value = "";
  };

  const addByUrl = () => {
    const trimmed = urlInput.trim();
    if (!trimmed) return;
    if (images.length >= MAX_IMAGES) {
      reportError(`Maximum ${MAX_IMAGES} photos per product.`);
      return;
    }
    if (!isSafeAssetUrl(trimmed)) {
      reportError("Enter a valid HTTPS image URL (or /images/... path).");
      return;
    }
    onChange([
      ...images,
      {
        id: `img-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        url: trimmed,
        alt: `${productName} photo ${images.length + 1}`,
      },
    ]);
    setUrlInput("");
    setUrlOpen(false);
  };

  const addPreset = (preset: { label: string; url: string }) => {
    if (images.length >= MAX_IMAGES) {
      reportError(`Maximum ${MAX_IMAGES} photos per product.`);
      return;
    }
    onChange([
      ...images,
      {
        id: `img-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        url: preset.url,
        alt: `${productName} — ${preset.label}`,
      },
    ]);
  };

  const makePrimary = (idx: number) => {
    if (idx === 0) return;
    const copy = [...images];
    const [picked] = copy.splice(idx, 1);
    copy.unshift(picked);
    onChange(copy);
  };

  const move = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= images.length) return;
    const copy = [...images];
    [copy[idx], copy[target]] = [copy[target], copy[idx]];
    onChange(copy);
  };

  const remove = (idx: number) => {
    onChange(images.filter((_, i) => i !== idx));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-semibold text-[#0A0A0B]/80">
          Product Photos ({images.length}/{MAX_IMAGES})
        </span>
        <span className="text-[10px] font-medium uppercase tracking-[0.1em] text-[#8A8A93]">
          Auto-compressed · 1st = Main
        </span>
      </div>

      {/* Dropzone & Mobile Camera / Gallery Buttons */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragging(false);
          void handleFiles(e.dataTransfer.files);
        }}
        className={`border-2 border-dashed p-3.5 transition-colors ${
          dragging
            ? "border-[#7B1FFF] bg-[#7B1FFF]/10"
            : "border-black/20 bg-white"
        }`}
      >
        <div className={`grid gap-2 ${compact ? "grid-cols-2" : "grid-cols-2 sm:grid-cols-4"}`}>
          <button
            type="button"
            disabled={processing}
            onClick={() => fileInputRef.current?.click()}
            className="flex min-h-[44px] items-center justify-center gap-1.5 bg-[#7B1FFF] px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#3A0CA3] disabled:opacity-60"
          >
            <Upload className="h-3.5 w-3.5 shrink-0" />
            {processing ? "Optimizing..." : "Upload"}
          </button>

          <button
            type="button"
            disabled={processing}
            onClick={() => cameraInputRef.current?.click()}
            className="flex min-h-[44px] items-center justify-center gap-1.5 border border-[#0A0A0B] bg-white px-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[#0A0A0B] transition-colors hover:bg-[#0A0A0B] hover:text-white disabled:opacity-60"
          >
            <Camera className="h-3.5 w-3.5 shrink-0" />
            Camera
          </button>

          <button
            type="button"
            onClick={() => {
              setUrlOpen((v) => !v);
              setShowPresets(false);
            }}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 border px-3 text-[11px] font-bold uppercase tracking-[0.12em] transition-colors ${
              urlOpen
                ? "border-[#7B1FFF] bg-[#7B1FFF]/10 text-[#7B1FFF]"
                : "border-black/20 bg-white text-[#0A0A0B] hover:border-[#7B1FFF]"
            }`}
          >
            <Link2 className="h-3.5 w-3.5 shrink-0" />
            Paste URL
          </button>

          <button
            type="button"
            onClick={() => {
              setShowPresets((v) => !v);
              setUrlOpen(false);
            }}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 border px-3 text-[11px] font-bold uppercase tracking-[0.12em] transition-colors ${
              showPresets
                ? "border-[#7B1FFF] bg-[#7B1FFF]/10 text-[#7B1FFF]"
                : "border-black/20 bg-white text-[#0A0A0B] hover:border-[#7B1FFF]"
            }`}
          >
            <Star className="h-3.5 w-3.5 shrink-0" />
            Presets
          </button>
        </div>

        <p className="mt-2.5 hidden text-center text-[11px] text-[#8A8A93] sm:block">
          Drag &amp; drop up to {MAX_IMAGES} JPG, PNG, or WebP images — auto-resized for fast mobile loading
        </p>

        {/* Hidden Native Inputs */}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          className="hidden"
          onChange={(e) => void handleFiles(e.target.files)}
        />
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="hidden"
          onChange={(e) => void handleFiles(e.target.files)}
        />

        {/* Paste HTTPS URL Drawer */}
        {urlOpen && (
          <div className="mt-3 flex flex-col gap-2 border-t border-black/10 pt-3 sm:flex-row">
            <input
              type="url"
              value={urlInput}
              onChange={(e) => setUrlInput(e.target.value)}
              placeholder="https://cdn.yourstore.com/hoodie.jpg"
              className="h-11 flex-1 border border-black/20 bg-[#F6F4F8] px-3 text-base text-[#0A0A0B] focus:border-[#7B1FFF] focus:outline-none sm:h-10 sm:text-xs"
            />
            <button
              type="button"
              onClick={addByUrl}
              className="h-11 shrink-0 bg-[#0A0A0B] px-4 text-xs font-bold uppercase tracking-[0.14em] text-white sm:h-10"
            >
              Add Link
            </button>
          </div>
        )}

        {/* Quick Studio Presets Grid */}
        {showPresets && (
          <div className="mt-3 grid grid-cols-4 gap-2 border-t border-black/10 pt-3">
            {STUDIO_PRESETS.map((preset) => (
              <button
                key={preset.url}
                type="button"
                onClick={() => addPreset(preset)}
                className="group relative overflow-hidden border border-black/15 bg-[#121216] text-left transition-colors hover:border-[#7B1FFF]"
              >
                <img
                  src={preset.url}
                  alt={preset.label}
                  className="aspect-square w-full object-cover transition-transform group-hover:scale-105"
                />
                <span className="block truncate bg-[#0A0A0B] px-1.5 py-1 text-[9px] font-bold uppercase tracking-[0.1em] text-white">
                  + {preset.label}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Selected Photo Thumbnails with One-Tap Reorder / Cover / Delete */}
      {images.length > 0 && (
        <div className={`grid gap-2.5 ${compact ? "grid-cols-2 sm:grid-cols-3" : "grid-cols-2 sm:grid-cols-3 md:grid-cols-4"}`}>
          {images.map((img, idx) => (
            <div
              key={img.id}
              className={`relative overflow-hidden border-2 bg-[#121216] ${
                idx === 0 ? "border-[#7B1FFF]" : "border-black/15"
              }`}
            >
              <img
                src={img.url}
                alt={img.alt}
                className="aspect-[4/5] w-full object-cover"
              />
              {idx === 0 ? (
                <span className="absolute left-1.5 top-1.5 bg-[#7B1FFF] px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.12em] text-white">
                  Main
                </span>
              ) : (
                <button
                  type="button"
                  onClick={() => makePrimary(idx)}
                  className="absolute left-1.5 top-1.5 bg-[#0A0A0B]/85 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-[0.1em] text-white hover:bg-[#7B1FFF]"
                >
                  Set Main
                </button>
              )}

              <div className="flex items-center justify-between border-t border-black/10 bg-[#F6F4F8] p-1">
                <div className="flex items-center gap-0.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => move(idx, -1)}
                    aria-label="Move photo left"
                    className="flex h-8 w-8 items-center justify-center border border-black/15 bg-white text-[#0A0A0B] disabled:opacity-30"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === images.length - 1}
                    onClick={() => move(idx, 1)}
                    aria-label="Move photo right"
                    className="flex h-8 w-8 items-center justify-center border border-black/15 bg-white text-[#0A0A0B] disabled:opacity-30"
                  >
                    <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => remove(idx)}
                  aria-label="Remove photo"
                  className="flex h-8 w-8 items-center justify-center border border-red-200 bg-white text-red-600 hover:bg-red-600 hover:text-white"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
