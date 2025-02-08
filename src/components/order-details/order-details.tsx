import React, { useState } from "react";
import { ChevronsUpDown, Info, Phone } from "lucide-react";
import sampleOrderImage from "@/assets/pngs/sample-order.jpg";
import SelectPickupModal from "@/components/modals/select-pickup-modal";

const OrderDetails = () => {
  const [isPickupModalOpen, setIsPickupModalOpen] = useState(false);

  return (
    <>
      <div className="bg-white flex flex-col gap-6 md:gap-0 md:flex-row justify-between items-center p-4 rounded-lg">
        <div className="flex flex-col gap-4 font-inter w-full md:w-fit">
          <div className="flex-col gap-2 ">
            <h4 className="font-montserrat text-3xl font-semibold">
              Ordering From
            </h4>
            <h6 className="text-lg">The Taste of Italy - US Downtown</h6>
          </div>
          <div className="text-base">
            <div>123 Main Street, Chicago, IL 60601, United States</div>
            <div className="flex items-center gap-1">
              <Phone />
              +1 (555) 123-4567
            </div>
          </div>
          <div className="flex flex-col gap-3 text-base">
            <div className="text-green-500">Open until 10:00 PM</div>
            <div className="flex items-center gap-1 hover:underline cursor-pointer w-fit">
              <Info />
              More Info
            </div>
            <button
              className="flex items-center text-base gap-2 border-2 border-zinc-200 rounded-lg p-2 w-fit cursor-pointer hover:bg-zinc-100"
              onClick={() => setIsPickupModalOpen(true)}
            >
              <div className="border-r border-zinc-200 pr-2">Pickup</div>
              <div className="flex items-center gap-1">
                Today, 20-25 min <ChevronsUpDown className="w-4 h-4" />
              </div>
            </button>
          </div>
        </div>

        <div
          className="aspect-video w-full md:w-[658px] h-auto rounded-lg overflow-hidden bg-cover bg-center"
          style={{ backgroundImage: `url(${sampleOrderImage.src})` }}
        />
      </div>

      <SelectPickupModal
        open={isPickupModalOpen}
        onOpenChange={setIsPickupModalOpen}
      />
    </>
  );
};

export default OrderDetails;
