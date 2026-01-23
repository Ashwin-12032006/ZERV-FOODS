import React, { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useWebsiteConfig } from "@/context/webconfig-context";
import Image from "next/image";
import { X } from "lucide-react";

const EntranceModal = () => {
  const { config, isConfigLoaded } = useWebsiteConfig();
  const { entranceModal } = config;
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    if (isConfigLoaded && entranceModal?.enabled) {
      // Check date range
      const now = new Date();
      if (entranceModal.startAt) {
        const start = new Date(entranceModal.startAt);
        if (now < start) return;
      }
      if (entranceModal.endAt) {
        const end = new Date(entranceModal.endAt);
        if (now > end) return;
      }

      const hasSeenModal = sessionStorage.getItem("hasSeenEntranceModal");
      if (!hasSeenModal) {
        // Add a small delay for a better entrance experience
        const timer = setTimeout(() => {
          setIsOpen(true);
        }, 1000);
        return () => clearTimeout(timer);
      }
    }
  }, [isConfigLoaded, entranceModal]);

  const handleClose = () => {
    setIsOpen(false);
    sessionStorage.setItem("hasSeenEntranceModal", "true");
  };

  if (!entranceModal || !entranceModal.enabled) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={(open) => {
      if (!open) handleClose();
    }}>
      <DialogContent 
        className="sm:max-w-[450px] p-4 overflow-visible rounded-2xl border-none shadow-2xl"
        onImageCloseButton={
          <div className="bg-white hover:bg-neutral-50 p-2.5 rounded-full shadow-2xl transition-all duration-200 border border-neutral-200">
            <X className="h-4 w-4 text-neutral-900" />
          </div>
        }
      >
        {/* Top Image */}
        <div className="relative w-full aspect-[2/1] rounded-xl overflow-hidden mb-4">
          {entranceModal.imageUrl ? (
            <img
              src={entranceModal.imageUrl}
              alt={entranceModal.title}
              className="w-full h-full object-cover"
            />
          ) : (
             <div className="w-full h-full bg-neutral-200 flex items-center justify-center">
                <span className="text-neutral-400">Welcome</span>
             </div>
          )}
        </div>

        {/* Content Section */}
        <div className="flex flex-col space-y-3">
          <DialogTitle className="text-xl font-bold text-neutral-900 leading-tight">
            {entranceModal.title}
          </DialogTitle>
          
          <p className="text-neutral-600 text-[15px] leading-[1.5] font-medium">
            {entranceModal.body}
          </p>

          <div className="pt-0.5">
            <Button
              className="bg-[var(--primary)] hover:opacity-90 text-white px-5 py-3 h-auto text-[15px] font-bold rounded-xl shadow-md transition-all active:scale-95"
              onClick={() => {
                if (entranceModal.ctaLink) {
                  window.open(entranceModal.ctaLink, "_blank");
                }
                handleClose();
              }}
            >
              {entranceModal.ctaLabel || "Let's go"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EntranceModal;
