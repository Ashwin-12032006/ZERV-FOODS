"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ScrollArea } from "../ui/scroll-area";

interface PointHistoryModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

type PointHistoryItem = {
  type: "earned" | "rewarded" | "refunded";
  points: number;
  date: string;
  orderType: "Pickup" | "Delivery";
};

const pointHistory: PointHistoryItem[] = [
  {
    type: "earned",
    points: 100,
    date: "Jan 01, 2025 13:00",
    orderType: "Pickup",
  },
  {
    type: "rewarded",
    points: 500,
    date: "Dec 31, 2024 15:30",
    orderType: "Delivery",
  },
  {
    type: "refunded",
    points: -100,
    date: "Dec 30, 2024 12:00",
    orderType: "Pickup",
  },
  {
    type: "earned",
    points: 150,
    date: "Dec 29, 2024 18:45",
    orderType: "Delivery",
  },
];

const statusConfig = {
  earned: {
    label: "Earned",
    bgColor: "bg-green-100",
    textColor: "text-green-800",
    pointsColor: "text-green-600",
  },
  rewarded: {
    label: "Rewarded",
    bgColor: "bg-blue-100",
    textColor: "text-blue-800",
    pointsColor: "text-blue-600",
  },
  refunded: {
    label: "Refunded",
    bgColor: "bg-red-100",
    textColor: "text-red-800",
    pointsColor: "text-red-600",
  },
};

const PointHistoryModal: React.FC<PointHistoryModalProps> = ({
  open,
  onOpenChange,
}) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle className="font-montserrat font-semibold text-2xl">
            Point History
          </DialogTitle>
        </DialogHeader>
        <ScrollArea className="max-h-[400px]">
          <div className="space-y-3">
            {pointHistory.map((item, i) => {
              const status = statusConfig[item.type];
              return (
                <div
                  key={i}
                  className="bg-zinc-50 p-3 rounded-lg flex justify-between font-inter"
                >
                  <div className="space-y-2">
                    <div
                      className={`${status.bgColor} ${status.textColor} w-fit px-2 py-1 rounded-lg text-sm`}
                    >
                      {status.label}
                    </div>
                    <div className="text-zinc-600">
                      {item?.orderType} | {item?.date}
                    </div>
                    <div className="underline text-primary cursor-pointer hover:text-primary/80">
                      View Order Details
                    </div>
                  </div>
                  <div className={`${status.pointsColor} font-medium text-lg`}>
                    {item.points > 0 ? "+" : ""}
                    {item.points}
                  </div>
                </div>
              );
            })}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
};

export default PointHistoryModal;
