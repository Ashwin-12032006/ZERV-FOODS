"use client";
import { Icons } from "@/components/icons";
import MenuItemCard from "@/components/menu-item-card/menu-item-card";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";
import PointHistoryModal from "@/components/modals/point-history-modal";

const Rewards = () => {
  const [selectedPoints, setSelectedPoints] = useState<number | null>(null);
  const [historyModalOpen, setHistoryModalOpen] = useState(false);

  return (
    <main className="space-y-4 max-w-2xl mx-auto">
      <div className="font-montserrat text-3xl font-semibold">Rewards</div>
      <div className="bg-primary-light flex flex-col justify-center gap-4 p-4 rounded-lg">
        <div className="flex justify-between items-center font-inter text-sm md:text-base">
          <div className="font-medium">Points Available</div>
          <button
            onClick={() => setHistoryModalOpen(!selectedPoints)}
            className="underline hover:text-primary"
          >
            History
          </button>
        </div>
        <div className="flex items-center justify-between gap-2 text-4xl font-bold font-montserrat">
          <div className="text-primary">502</div>
          <Icons.reward className="w-10 h-10 text-primary" />
        </div>
      </div>
      <div className="flex justify-between items-center">
        <div className="text-xl font-medium font-montserrat">Redeem Points</div>
        <Select>
          <SelectTrigger className="w-[180px] font-inter">
            <SelectValue placeholder="All Locations" />
          </SelectTrigger>
          <SelectContent className="font-inter">
            <SelectGroup>
              <SelectItem value="downtown">Downtown</SelectItem>
              <SelectItem value="suburbs">Suburbs</SelectItem>
              <SelectItem value="uptown">Uptown</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center gap-2">
        {[
          { value: 500, label: "500" },
          { value: 750, label: "750" },
          { value: 1000, label: "1K" },
          { value: 1250, label: "1.25K" },
        ].map((option) => (
          <button
            key={option.value}
            onClick={() => setSelectedPoints(option.value)}
            className={`border-2 px-4 py-1 rounded-xl transition-colors ${
              selectedPoints === option.value
                ? "bg-primary text-white border-transparent"
                : "border-zinc-300 hover:bg-zinc-200 hover:border-primary"
            }`}
          >
            {option.label}
          </button>
        ))}
      </div>

      {/* <div className="w-full space-y-4">
        <MenuItemCard />
        <MenuItemCard />
      </div> */}

      <PointHistoryModal
        open={historyModalOpen}
        onOpenChange={setHistoryModalOpen}
      />
    </main>
  );
};

export default Rewards;
