import React, { useState } from "react";
import { ChevronsUpDown, Info, Phone } from "lucide-react";
import sampleOrderImage from "@/assets/pngs/sample-order.jpg";
import SelectPickupModal from "@/components/modals/select-pickup-modal";
import MoreInfoModal from "@/components/modals/more-info-modal"; // Import MoreInfoModal
import { IBranch } from "@/interfaces/branch.interface";
import { format, parse, isAfter } from "date-fns";

const OrderDetails = ({ selectedBranch }: { selectedBranch: IBranch }) => {
  const [isPickupModalOpen, setIsPickupModalOpen] = useState(false);
  const [isMoreInfoModalOpen, setIsMoreInfoModalOpen] = useState(false); // State for MoreInfoModal
  const [pickupDetails, setPickupDetails] = useState<{
    date: Date;
    time: string;
  } | null>(null);

  const handlePickupConfirm = (date: Date, time: string) => {
    setPickupDetails({ date, time });
  };

  // Get today's schedule
  const todayName = format(new Date(), "eeee").toLowerCase();
  const todaySchedule = selectedBranch.hours.storeHours.find(
    (schedule) => schedule.day.toLowerCase() === todayName
  );

  // Debugging logs
  console.log("Today's Name:", todayName);
  console.log("Today's Schedule:", todaySchedule);

  // Determine the "Open until" or "Closed now" message
  const now = new Date();
  let statusMessage = "Closed now";
  if (todaySchedule) {
    if (todaySchedule.isClosed) {
      console.log("Reason: Restaurant is marked as closed today.");
    } else {
      const closingTime = todaySchedule.close
        ? parse(todaySchedule.close, "HH:mm", new Date())
        : null;

      console.log("Closing Time:", closingTime);

      if (closingTime && isAfter(closingTime, now)) {
        statusMessage = `Open until ${format(closingTime, "hh:mm a")}`;
      } else {
        console.log("Reason: Current time is after the closing time.");
      }
    }
  } else {
    console.log("Reason: No schedule found for today.");
  }

  return (
    <>
      <div className="bg-white flex flex-col gap-6 md:gap-0 md:flex-row justify-between items-center p-4 rounded-lg">
        <div className="flex flex-col gap-4 font-inter w-full md:w-fit">
          <div className="flex-col gap-2 ">
            <h4 className="font-montserrat text-3xl font-semibold">
              Ordering From
            </h4>
            <h6 className="text-lg">{selectedBranch.name}</h6>
          </div>
          <div className="text-base">
            <div>{selectedBranch.address}</div>
            <div className="flex items-center gap-1">
              <Phone />
              {selectedBranch.phone}
            </div>
          </div>
          <div className="flex flex-col gap-3 text-base">
            <div className="text-green-500">{statusMessage}</div>
            <div
              className="flex items-center gap-1 hover:underline cursor-pointer w-fit"
              onClick={() => setIsMoreInfoModalOpen(true)} // Open MoreInfoModal
            >
              <Info />
              More Info
            </div>
            <button
              className="flex items-center text-base gap-2 border-2 border-zinc-200 rounded-lg p-2 w-fit cursor-pointer hover:bg-zinc-100"
              onClick={() => setIsPickupModalOpen(true)}
            >
              <div className="border-r border-zinc-200 pr-2">Pickup</div>
              <div className="flex items-center gap-1">
                {pickupDetails
                  ? `${
                      format(pickupDetails.date, "PPP") ===
                      format(new Date(), "PPP")
                        ? "Today"
                        : format(pickupDetails.date, "PPP")
                    }, ${pickupDetails.time}`
                  : "Today, 20-25 min"}{" "}
                <ChevronsUpDown className="w-4 h-4" />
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
        branch={selectedBranch}
        onConfirm={handlePickupConfirm}
      />

      <MoreInfoModal
        isOpen={isMoreInfoModalOpen}
        onClose={() => setIsMoreInfoModalOpen(false)} // Close MoreInfoModal
        branch={selectedBranch} // Pass the selected branch
      />
    </>
  );
};

export default OrderDetails;
