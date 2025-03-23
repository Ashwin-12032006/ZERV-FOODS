import { Utensils } from "lucide-react";
import React from "react";

const NoData = ({ text = "It's Breezy in here" }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-2 text-center font-montserrat text-zinc-400">
      <Utensils className="w-12 h-12" />
      <p>{text}</p>
    </div>
  );
};

export default NoData;
