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
  hideTags?: boolean;
}

const DietaryFilter = ({
  selectedOptions,
  setSelectedOptions,
  hideTags = false,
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
      {!hideTags && (
        <div className="flex flex-wrap gap-2">
          {selectedOptions.map((opt) => (
            <span
              key={opt.dietaryOptionName}
              className="flex items-center bg-white border border-[#D0D5DD] rounded-full px-3 h-[28px] text-center font-inter font-normal text-xs leading-[100%] text-[#667085] text-ellipsis whitespace-nowrap overflow-hidden"
            >
              {opt.dietaryOptionName}
              <button
                className="ml-1 flex items-center focus:outline-none"
                onClick={() => handleRemove(opt.dietaryOptionName)}
                aria-label={`Remove ${opt.dietaryOptionName}`}
                type="button"
              >
                <X size={14} className="text-[#667085]" strokeWidth={2} />
              </button>
            </span>
          ))}
        </div>
      )}
      <Select onValueChange={handleSelect} disabled={loading} value={selectValue}>
        <SelectTrigger className="w-fit min-w-[90px] h-[32px] px-3 mx-2 text-sm bg-white font-inter font-medium text-[#101828] border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-colors flex items-center gap-2">
          <div className="flex items-center gap-1.5">
            <svg width="14" height="10" viewBox="0 0 18 12" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M4 6H14M1.5 1H16.5M6.5 11H11.5" stroke="#344054" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            <span className="text-[#344054] font-semibold text-sm">Filters</span>
          </div>
          {/* SelectValue is hidden visually but kept for accessibility/functionality if needed, OR we just don't use it if we want static text. 
              The SelectValue usually displays the selected option. Since we reset selection immediately, placeholder shows. 
              But we want "Filters" + Icon always. 
              The SelectTrigger children render inside. 
          */}
          <span className="sr-only"><SelectValue placeholder="Filters" /></span>
        </SelectTrigger>
        <SelectContent>
          {options.filter((opt) => !selectedOptions.some((o) => o.dietaryOptionName === opt.dietaryOptionName)).length > 0 ? (
            options
              .filter((opt) => !selectedOptions.some((o) => o.dietaryOptionName === opt.dietaryOptionName))
              .map((opt) => (
                <SelectItem
                  key={opt.dietaryOptionName}
                  value={opt.dietaryOptionName}
                  className="font-inter font-normal text-sm leading-[100%] tracking-[0%] text-[#667085]"
                >
                  {opt.dietaryOptionName}
                </SelectItem>
              ))
          ) : (
            <div className="px-3 py-2 select-none font-inter font-normal text-sm leading-[100%] tracking-[0%] text-[#667085]">
              You selected all options
            </div>
          )}
        </SelectContent>
      </Select>
    </div>
  );
};

export default DietaryFilter;
