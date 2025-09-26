"use client";

import React, { useEffect, useState } from "react";
import { useWebsiteConfig } from "@/context/webconfig-context";
import EntranceModal from "./entrance-modal";

const isWithinWindow = (startAt?: string | null, endAt?: string | null) => {
  const now = new Date();
  if (startAt) {
    const start = new Date(startAt);
    if (now < start) return false;
  }
  if (endAt) {
    const end = new Date(endAt);
    if (now > end) return false;
  }
  return true;
};

export const GlobalEntranceModal: React.FC = () => {
  const { config } = useWebsiteConfig();
  const modal = config.entranceModal;
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!modal || !modal.enabled) {
      setOpen(false);
      return;
    }
    if (!isWithinWindow(modal.startAt, modal.endAt)) {
      setOpen(false);
      return;
    }
    // Simplified behavior: always show when enabled and within window
    setOpen(true);
  }, [modal]);

  const handleOpenChange = (value: boolean) => {
    if (!modal) return setOpen(false);
    setOpen(value);
  };

  if (!modal) return null;

  return (
    <EntranceModal
      open={open}
      onOpenChange={handleOpenChange}
      title={modal.title}
      body={modal.body}
      imageUrl={modal.imageUrl || undefined}
      ctaLabel={modal.ctaLabel}
      ctaLink={modal.ctaLink}
    />
  );
};

export default GlobalEntranceModal;


