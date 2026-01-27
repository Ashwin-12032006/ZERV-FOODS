import React, { useEffect, useState } from "react";
import { MenuService } from "@/services/menu.service";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { X } from "lucide-react";

interface DietaryOption {
  _id: string;
  dietaryOptionName: string;
  dietaryOptionId: string;
}

// Accept selectedOptions and setSelectedOptions as props
interface DietaryFilterProps {
  selectedOptions: DietaryOption[];
  setSelectedOptions: React.Dispatch<React.SetStateAction<DietaryOption[]>>;
}

const DietaryFilter = ({
  selectedOptions,
  setSelectedOptions,
}: DietaryFilterProps) => {
  const [options, setOptions] = useState<DietaryOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectValue, setSelectValue] = useState<string>("");

  useEffect(() => {
    setLoading(true);
    MenuService.getAllDietaryOptions()
      .then((res) => {
        setOptions(res.data.items || []);
      })
      .finally(() => setLoading(false));
  }, []);

  // Use dietaryOptionName as the value
  const handleSelect = (selectedName: string) => {
    const found = options.find((opt) => opt.dietaryOptionName === selectedName);
    if (found && !selectedOptions.some((o) => o.dietaryOptionName === found.dietaryOptionName)) {
      setSelectedOptions([...selectedOptions, found]);
      // Wrap in setTimeout to avoid "Maximum update depth exceeded" error
      // caused by updating state during render cycle of controlled component
      setTimeout(() => setSelectValue(""), 0);
    }
  };

  const handleRemove = (name: string) => {
    setSelectedOptions(selectedOptions.filter((o) => o.dietaryOptionName !== name));
  };

  return (
    <div className="flex flex-row gap-2 items-center justify-end">
      <div className="flex flex-wrap gap-2">
        {selectedOptions.map((opt) => (
          <span
            key={opt.dietaryOptionName}
            className="flex items-center bg-white border border-[#D0D5DD] rounded-full px-[14px] h-[34px] text-center font-inter font-normal text-[16px] leading-[100%] text-[#667085] text-ellipsis whitespace-nowrap overflow-hidden"
          >
            {opt.dietaryOptionName}
            <button
              className="ml-1 flex items-center focus:outline-none"
              onClick={() => handleRemove(opt.dietaryOptionName)}
              aria-label={`Remove ${opt.dietaryOptionName}`}
              type="button"
            >
              <X size={16} className="text-[#667085]" strokeWidth={2} />
            </button>
          </span>
        ))}
      </div>
      <Select onValueChange={handleSelect} disabled={loading} value={selectValue}>
        <SelectTrigger className="w-[90px] mx-2 text-sm bg-white font-inter font-normal text-[16px] leading-[100%] tracking-[0%] text-[#667085] border border-[#D0D5DD]">
          <SelectValue placeholder={loading ? "Loading..." : "Filter"} />
        </SelectTrigger>
        <SelectContent>
          {options.filter((opt) => !selectedOptions.some((o) => o.dietaryOptionName === opt.dietaryOptionName)).length > 0 ? (
            options
              .filter((opt) => !selectedOptions.some((o) => o.dietaryOptionName === opt.dietaryOptionName))
              .map((opt) => (
                <SelectItem
                  key={opt.dietaryOptionName}
                  value={opt.dietaryOptionName}
                  className="font-inter font-normal text-[16px] leading-[100%] tracking-[0%] text-[#667085]"
                >
                  {opt.dietaryOptionName}
                </SelectItem>
              ))
          ) : (
            <div className="px-3 py-2 text-gray-500 text-sm select-none font-inter font-normal text-[16px] leading-[100%] tracking-[0%] text-[#667085]">
              You selected all options
            </div>
          )}
        </SelectContent>
      </Select>
    </div>
  );
};

export default DietaryFilter;
