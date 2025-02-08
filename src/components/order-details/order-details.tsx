import React from "react";
import { Info, Phone } from "lucide-react";
import sampleOrderImage from "@/assets/pngs/sample-order.jpg";

const OrderDetails = () => {
  return (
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

        <div className="flex flex-col gap-2 text-base">
          <div className="text-green-500">Open until 10:00 PM</div>
          <div className="flex items-center gap-1 hover:underline cursor-pointer w-fit">
            <Info />
            More Info
          </div>
        </div>
      </div>

      <div
        className="aspect-video w-full md:w-[658px] h-auto rounded-lg overflow-hidden bg-cover bg-center"
        style={{ backgroundImage: `url(${sampleOrderImage.src})` }}
      />
    </div>
  );
};

export default OrderDetails;
