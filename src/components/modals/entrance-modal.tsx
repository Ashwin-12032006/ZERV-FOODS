"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import Image from "next/image";
import React, { useState } from "react";

export interface EntranceModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title?: string;
  body?: string;
  imageUrl?: string;
  ctaLabel?: string;
  ctaLink?: string;
}

export const EntranceModal: React.FC<EntranceModalProps> = ({
  open,
  onOpenChange,
  title,
  body,
  imageUrl,
  ctaLabel,
  ctaLink,
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[480px] p-0 pt-2 overflow-hidden">
        <DialogHeader className="px-5 pr-12 mb-2 max-h-24 overflow-y-auto">
          {title ? (
            <DialogTitle className="font-montserrat font-bold text-xl md:text-2xl leading-snug break-words">
              {title}
            </DialogTitle>
          ) : (
            <DialogTitle className="sr-only">Notice</DialogTitle>
          )}
        </DialogHeader>

        {imageUrl ? (
          <div className="w-full h-[220px] md:h-[260px] relative bg-black/90 rounded-md border border-zinc-200 overflow-hidden">
            <Image
              src={imageUrl}
              alt={title || "Notice"}
              fill
              className={`object-contain transition-opacity duration-300 ${imageLoaded ? "opacity-100" : "opacity-0"}`}
              onLoadingComplete={() => setImageLoaded(true)}
            />
          </div>
        ) : null}

        <div className="p-5 pt-4">
          {body ? (
            <p className="font-inter text-sm md:text-base text-zinc-700 whitespace-pre-line">{body}</p>
          ) : null}

          {ctaLabel && ctaLink ? (
            <a
              href={ctaLink}
              className="mt-4 inline-flex items-center justify-center rounded-md bg-primary hover:bg-primary-hover text-white font-montserrat text-sm md:text-base px-4 py-2"
            >
              {ctaLabel}
            </a>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EntranceModal;


