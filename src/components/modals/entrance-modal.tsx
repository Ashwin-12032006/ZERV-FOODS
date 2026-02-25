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

// Module-level guard: Resets only on page refresh/hard refresh
let hasShownThisSession = false;

const EntranceModal = () => {
  const { config, isConfigLoaded } = useWebsiteConfig();
  const { entranceModal } = config;
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    // Only trigger once per page load using module-level guard
    if (isConfigLoaded && entranceModal?.enabled && !hasShownThisSession) {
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

      const timer = setTimeout(() => {
        setIsOpen(true);
        hasShownThisSession = true;
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [isConfigLoaded, entranceModal]);

  const handleClose = () => {
    setIsOpen(false);
  };

  if (!entranceModal || !entranceModal.enabled || true) {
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
                handleClose();
                window.location.href = "https://zervfoods.com/";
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
