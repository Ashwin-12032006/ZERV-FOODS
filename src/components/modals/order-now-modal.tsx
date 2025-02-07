"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { LocateFixed, Package, Store } from "lucide-react";
import mapImage from "@/assets/pngs/map-box.png";
import React from "react";
import { useRouter } from "next/navigation";

interface OrderNowModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const OrderNowModal: React.FC<OrderNowModalProps> = ({
  open,
  onOpenChange,
}) => {
  const router = useRouter();
  const [selected, setSelected] = React.useState<"pickup" | "delivery">(
    "pickup"
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[745px] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-montserrat font-bold text-2xl">
            Order Now
          </DialogTitle>
        </DialogHeader>

        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-1">
            <div className="font-inter">Select Order Type</div>
            <div className="flex justify-between gap-3 w-full">
              <div
                className={`flex items-center border-2 justify-between flex-1 p-4 rounded-lg cursor-pointer ${
                  selected === "pickup"
                    ? "bg-secondary text-white border-transparent"
                    : "border-2 border-zinc-200"
                }`}
                onClick={() => setSelected("pickup")}
              >
                <div className="flex flex-col gap-1 font-inter">
                  <span className="font-montserrat text-lg font-medium">
                    Pickup
                  </span>
                  <span>Get it faster and save on fees</span>
                </div>

                <Store className="w-6 h-6" />
              </div>
              <div
                className={`flex items-center border-2  justify-between flex-1 p-4 rounded-lg cursor-pointer ${
                  selected === "delivery"
                    ? "bg-secondary text-white border-transparent"
                    : " border-2 border-zinc-200"
                }`}
                onClick={() => setSelected("delivery")}
              >
                <div className="flex flex-col gap-1 font-inter">
                  <span className="font-montserrat text-lg font-medium">
                    Delivery
                  </span>
                  <span>Fast, fresh, and at your door</span>
                </div>

                <Package className="w-8 h-8 " />
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 font-inter">
            <div className="font-inter">Select Location</div>
            <div className="border-2 w-full border-zinc-300 rounded-lg p-3 flex items-center justify-between">
              <span>123 Main Street, City, State</span>
              <LocateFixed />
            </div>
            <div className="border-2 w-full border-zinc-300 rounded-lg p-3 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="font-montserrat font-semibold text-xl underline">
                  The Taste of Italy - US Downtown
                </span>
                <div>123 Main Street, Chicago, IL 60601, United States.</div>
              </div>

              <div>
                <img src={mapImage.src} alt="map" />
              </div>
            </div>
            <div className="border-2 w-full border-zinc-300 rounded-lg p-3 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="font-montserrat font-semibold text-xl underline">
                  The Taste of Italy - US Downtown
                </span>
                <div>123 Main Street, Chicago, IL 60601, United States.</div>
              </div>

              <div>
                <img src={mapImage.src} alt="map" />
              </div>
            </div>
            <div className="border-2 w-full border-zinc-300 rounded-lg p-3 flex items-center justify-between">
              <div className="flex flex-col">
                <span className="font-montserrat font-semibold text-xl underline">
                  The Taste of Italy - US Downtown
                </span>
                <div>123 Main Street, Chicago, IL 60601, United States.</div>
              </div>

              <div>
                <img src={mapImage.src} alt="map" />
              </div>
            </div>
          </div>
          <button
            className="bg-primary hover:bg-primary-hover text-white font-montserrat font-semibold text-lg rounded-lg p-3"
            onClick={() => {
              onOpenChange(false);
              router.push("/menu");
            }}
          >
            Confirm Location
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default OrderNowModal;
