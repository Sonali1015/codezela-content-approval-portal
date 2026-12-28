"use client";

import React, { useEffect } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { ContentAsset } from "@/types/portal";

interface ArtworkLightboxProps {
  open: boolean;
  onClose: () => void;
  assets: ContentAsset[];
  activeIndex: number;
  onChangeIndex: (idx: number) => void;
  title: string;
}

export function ArtworkLightbox({
  open,
  onClose,
  assets,
  activeIndex,
  onChangeIndex,
  title,
}: ArtworkLightboxProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowLeft" && activeIndex > 0)
        onChangeIndex(activeIndex - 1);
      if (e.key === "ArrowRight" && activeIndex < assets.length - 1)
        onChangeIndex(activeIndex + 1);
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, activeIndex, assets.length, onChangeIndex, onClose]);

  if (!open || assets.length === 0) return null;
  const current = assets[activeIndex] ?? assets[0];

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label={`Enlarged artwork for ${title}`}
      onClick={onClose}
    >
      <div
        className="relative flex w-full max-w-4xl flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-3 flex w-full items-center justify-between text-white">
          <div>
            <p className="text-sm font-semibold">{title}</p>
            <p className="text-xs text-white/70">
              {current.fileName}
              {assets.length > 1
                ? ` • Slide ${activeIndex + 1} of ${assets.length}`
                : ""}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close enlarged view"
            className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="relative w-full overflow-hidden rounded-2xl bg-[#14151A] flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={current.url}
            alt={current.slideLabel || title}
            className="max-h-[75vh] w-auto object-contain"
          />
          {assets.length > 1 && (
            <>
              <button
                type="button"
                disabled={activeIndex === 0}
                onClick={() => onChangeIndex(activeIndex - 1)}
                aria-label="Previous slide"
                className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2.5 text-white hover:bg-black/80 disabled:opacity-30 transition"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                disabled={activeIndex === assets.length - 1}
                onClick={() => onChangeIndex(activeIndex + 1)}
                aria-label="Next slide"
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/60 p-2.5 text-white hover:bg-black/80 disabled:opacity-30 transition"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
