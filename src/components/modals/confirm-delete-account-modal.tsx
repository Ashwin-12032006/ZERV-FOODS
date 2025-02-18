"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface ConfirmDeleteAccountModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

const ConfirmDeleteAccountModal: React.FC<ConfirmDeleteAccountModalProps> = ({
  open,
  onOpenChange,
  onConfirm,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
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
            onClick={() => onOpenChange(false)}
            className="flex-1 rounded-lg py-2 bg-zinc-200 text-zinc-800 font-montserrat hover:bg-zinc-300 text-base font-medium"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 rounded-lg py-2 bg-red-600 text-white font-montserrat hover:bg-red-700 text-base font-medium"
          >
            Confirm
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ConfirmDeleteAccountModal;
