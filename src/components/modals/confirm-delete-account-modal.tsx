"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useState } from "react";

interface ConfirmDeleteAccountModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
}

const ConfirmDeleteAccountModal: React.FC<ConfirmDeleteAccountModalProps> = ({
  open,
  onOpenChange,
  onConfirm,
}) => {
  const [isDeleting, setIsDeleting] = useState(false);

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm();
    } catch (error) {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(newOpen) => {
        if (isDeleting) return;
        onOpenChange(newOpen);
      }}
    >
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="font-montserrat font-semibold text-2xl">
            Confirm Account Deletion
          </DialogTitle>
          <DialogDescription className="font-inter text-base pt-2">
            Are you sure you want to delete your account? This action cannot be
            undone.
          </DialogDescription>
        </DialogHeader>
        <div className="flex gap-3 pt-4">
          <button
            disabled={isDeleting}
            onClick={() => onOpenChange(false)}
            className="flex-1 rounded-lg py-2 bg-zinc-200 text-zinc-800 font-montserrat hover:bg-zinc-300 text-base font-medium disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleConfirm}
            disabled={isDeleting}
            className="flex-1 rounded-lg py-2 bg-red-600 text-white font-montserrat hover:bg-red-700 text-base font-medium disabled:opacity-50"
          >
            {isDeleting ? "Deleting..." : "Confirm"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDeleteAccountModal;
