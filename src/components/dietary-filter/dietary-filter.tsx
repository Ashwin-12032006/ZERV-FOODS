import React, { useEffect, useState } from "react";
import { MenuService } from "@/services/menu.service";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { X, Check, ChevronDown } from "lucide-react";

interface DietaryOption {
  _id: string;
  dietaryOptionName: string;
  dietaryOptionId: string;
}

interface DietaryFilterProps {
  selectedOptions: DietaryOption[];
  setSelectedOptions: React.Dispatch<React.SetStateAction<DietaryOption[]>>;
  sortBy?: string;
  setSortBy?: (val: string) => void;
  hideTags?: boolean;
}

const DietaryFilter = ({
  selectedOptions,
  setSelectedOptions,
  sortBy,
  setSortBy,
  hideTags = false,
}: DietaryFilterProps) => {
  const [options, setOptions] = useState<DietaryOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setLoading(true);
    MenuService.getAllDietaryOptions()
      .then((res) => {
        setOptions(res.data.items || []);
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = (found: DietaryOption) => {
    if (!selectedOptions.some((o) => o.dietaryOptionName === found.dietaryOptionName)) {
      setSelectedOptions([...selectedOptions, found]);
    }
    setIsOpen(false);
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

      <Popover open={isOpen} onOpenChange={setIsOpen}>
        <PopoverTrigger asChild>
          <button
            disabled={loading}
            className="w-fit min-w-[90px] h-[32px] px-3 mx-2 text-sm bg-white font-inter font-medium text-[#101828] border border-gray-200 rounded-lg shadow-sm hover:bg-gray-50 transition-colors flex items-center gap-2 outline-none"
          >
            <div className="flex items-center gap-1.5">
              <svg width="14" height="10" viewBox="0 0 18 12" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M4 6H14M1.5 1H16.5M6.5 11H11.5" stroke="#344054" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="text-[#344054] font-semibold text-sm">Filters</span>
              <ChevronDown className="w-4 h-4 text-[#344054] opacity-50 transition-transform duration-200" />
            </div>
          </button>
        </PopoverTrigger>
        <PopoverContent className="w-56 p-1 bg-white border border-gray-200 shadow-lg rounded-xl z-[100]" align="end">
          <div className="flex flex-col py-1">
            {setSortBy && (
              <>
                <div className="px-3 py-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider font-inter">
                  Sort By
                </div>
                {[
                  { value: "recommended", label: "Recommended" },
                  { value: "price-low-high", label: "Price: Low to High" },
                  { value: "price-high-low", label: "Price: High to Low" },
                ].map((item) => (
                  <button
                    key={item.value}
                    onClick={() => {
                      setSortBy(item.value);
                      setIsOpen(false);
                    }}
                    className={`flex items-center justify-between w-full px-3 py-2 text-sm transition-colors rounded-lg text-left font-inter ${sortBy === item.value ? "text-green-600 bg-green-50 font-semibold" : "text-[#667085] hover:bg-gray-50 hover:text-black"
                      }`}
                  >
                    {item.label}
                    {sortBy === item.value && <Check size={14} />}
                  </button>
                ))}
                <div className="h-px bg-gray-100 my-1 mx-2" />
                <div className="px-3 py-1.5 text-xs font-bold text-gray-500 uppercase tracking-wider font-inter">
                  Dietary Filters
                </div>
              </>
            )}

            {options.filter((opt) => !selectedOptions.some((o) => o.dietaryOptionName === opt.dietaryOptionName)).length > 0 ? (
              options
                .filter((opt) => !selectedOptions.some((o) => o.dietaryOptionName === opt.dietaryOptionName))
                .map((opt) => (
                  <button
                    key={opt.dietaryOptionName}
                    onClick={() => handleSelect(opt)}
                    className="flex items-center w-full px-3 py-2 text-sm text-[#667085] hover:bg-gray-50 hover:text-black transition-colors rounded-lg text-left font-inter"
                  >
                    {opt.dietaryOptionName}
                  </button>
                ))
            ) : (
              <div className="px-2 py-1 select-none font-inter font-normal text-sm text-[#667085] ">
                You selected all options
              </div>
            )}

            {selectedOptions.length > 0 && (
              <>
                <div className="h-px bg-gray-100 my-1 mx-2" />
                <button
                  onClick={() => {
                    setSelectedOptions([]);
                    setIsOpen(false);
                  }}
                  className="flex items-center w-full px-3 py-2 text-sm text-red-500 hover:bg-red-50 transition-colors rounded-lg text-left font-medium font-inter"
                >
                  Clear all filters
                </button>
              </>
            )}
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
};

export default DietaryFilter;
