"use client";

import React from "react";
import {
  BadgeCheck,
  Bookmark,
  ChevronLeft,
  ChevronRight,
  Heart,
  Maximize2,
  MessageCircle,
  MoreHorizontal,
  Send,
  ThumbsUp,
  Share2,
} from "lucide-react";
import { ContentAsset, SocialChannel } from "@/types/portal";
import { ChannelIcon } from "./ChannelBadge";

interface SocialPreviewCardProps {
  clientName: string;
  handle: string;
  channel: SocialChannel;
  assets: ContentAsset[];
  captionText: string;
  hashtags?: string;
  activeSlideIndex: number;
  onChangeSlide: (index: number) => void;
  onEnlarge?: () => void;
}

export function SocialPreviewCard({
  clientName,
  handle,
  channel,
  assets,
  captionText,
  hashtags,
  activeSlideIndex,
  onChangeSlide,
  onEnlarge,
}: SocialPreviewCardProps) {
  const safeIndex = Math.min(activeSlideIndex, Math.max(0, assets.length - 1));
  const currentAsset = assets[safeIndex];
  const isCarousel = assets.length > 1;

  return (
    <div className="rounded-2xl border border-[#E5E7EB] bg-white overflow-hidden">
      {/* Post Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-[#F0F0F4]">
        <div className="flex items-center gap-2.5">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-bold text-[#111827]">
                {clientName}
              </span>
              <BadgeCheck className="h-4 w-4 text-[#2563EB] fill-[#2563EB] stroke-white" />
            </div>
            <p className="text-[11px] text-[#6B7280]">
              {channel === "LinkedIn"
                ? "Promoted • Travel & Hospitality"
                : "Sponsored • Travel agency"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-[#6B7280]">
          <ChannelIcon channel={channel} className="h-4 w-4" />
          <MoreHorizontal className="h-4 w-4" />
        </div>
      </div>

      {/* Artwork Stage */}
      <div className="relative bg-[#14151A] aspect-[5/4] w-full overflow-hidden group">
        {currentAsset ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={currentAsset.url}
            alt={currentAsset.slideLabel || clientName}
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-xs text-[#9CA3AF]">
            No artwork uploaded yet
          </div>
        )}

        {onEnlarge && currentAsset && (
          <button
            type="button"
            onClick={onEnlarge}
            aria-label="Enlarge artwork"
            className="absolute right-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white opacity-90 hover:bg-black/80 transition"
          >
            <Maximize2 className="h-3.5 w-3.5" />
            Enlarge
          </button>
        )}

        {isCarousel && (
          <>
            <span className="absolute left-3 top-3 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-semibold text-white">
              Slide {safeIndex + 1} / {assets.length}
            </span>
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => onChangeSlide(safeIndex - 1)}
              aria-label="Previous slide"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-1.5 text-white hover:bg-black/80 disabled:opacity-30 transition"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={safeIndex === assets.length - 1}
              onClick={() => onChangeSlide(safeIndex + 1)}
              aria-label="Next slide"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full bg-black/55 p-1.5 text-white hover:bg-black/80 disabled:opacity-30 transition"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </>
        )}
      </div>

      {/* Carousel Dots */}
      {isCarousel && (
        <div className="flex items-center justify-center gap-1.5 py-2 bg-white border-b border-[#F0F0F4]">
          {assets.map((asset, idx) => (
            <button
              key={asset.id}
              type="button"
              onClick={() => onChangeSlide(idx)}
              aria-label={`View slide ${idx + 1}`}
              className={`h-2 rounded-full transition-all ${
                idx === safeIndex
                  ? "w-5 bg-[#D900FF]"
                  : "w-2 bg-[#D1D5DB] hover:bg-[#9CA3AF]"
              }`}
            />
          ))}
        </div>
      )}

      {/* Social Action Bar & Handle */}
      <div className="px-4 py-3">
        {channel === "Instagram" ? (
          <div className="flex items-center justify-between text-[#111827]">
            <div className="flex items-center gap-3.5">
              <Heart className="h-5 w-5" />
              <MessageCircle className="h-5 w-5" />
              <Send className="h-5 w-5" />
            </div>
            <Bookmark className="h-5 w-5" />
          </div>
        ) : (
          <div className="flex items-center justify-between text-xs font-medium text-[#6B7280] border-b border-[#F0F0F4] pb-2">
            <span className="inline-flex items-center gap-1.5">
              <ThumbsUp className="h-4 w-4" /> Like
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MessageCircle className="h-4 w-4" /> Comment
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Share2 className="h-4 w-4" /> Share
            </span>
          </div>
        )}

        <div className="mt-2.5 text-xs text-[#111827]">
          <span className="font-bold mr-1.5">{handle}</span>
          <span className="text-[#374151] line-clamp-2">
            {captionText || "Write a caption your client can review..."}
          </span>
          {hashtags && (
            <p className="mt-1 text-[#2563EB] truncate">{hashtags}</p>
          )}
        </div>
      </div>
    </div>
  );
}
