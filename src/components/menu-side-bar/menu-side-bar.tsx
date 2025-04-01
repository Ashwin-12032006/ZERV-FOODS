import React from "react";
import NoData from "../empty-states/no-data";

// Add interface for category data
interface ICategory {
  _id: string;
  categoryName: string;
  description: string;
  items: Array<{ itemId: string; itemName: string }>;
  locations: Array<{ branchId: string; branchName: string }>;
  sequence: number;
  isAvailable: boolean;
  categoryId: string;
}

interface MenuSidebarProps {
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
  categories: ICategory[];
  isLoading: boolean;
}

const MenuSidebar: React.FC<MenuSidebarProps> = ({
  selectedCategory,
  onCategorySelect,
  categories = [],
  isLoading = false,
}) => {
  if (isLoading) {
    return (
      <div className="flex w-full flex-col gap-2">
        <div className="animate-pulse bg-gray-200 h-10 rounded-md"></div>
        <div className="animate-pulse bg-gray-200 h-10 rounded-md"></div>
        <div className="animate-pulse bg-gray-200 h-10 rounded-md"></div>
        <div className="animate-pulse bg-gray-200 h-10 rounded-md"></div>
      </div>
    );
  }

  if (categories.length === 0) {
    return (
      <div className="text-center py-4 text-gray-500">
        <NoData text="No categories available" />
      </div>
    );
  }

  return (
    <div className="flex w-full flex-row py-4 md:py-2 md:flex-col gap-2 overflow-x-auto scrollbar-thumb-rounded-full scrollbar-track-rounded-full scrollbar scrollbar-thumb-primary scrollbar-h-2 scrollbar-track-transparent ">
      {categories.map((category) => (
        <button
          key={category._id}
          onClick={() => onCategorySelect(category.categoryName)}
          className={`text-left text-sm md:text-base py-2 px-4 rounded-md transition-colors text-nowrap ${
            selectedCategory === category.categoryName
              ? "bg-secondary text-white"
              : "hover:bg-gray-100"
          }`}
        >
          {category.categoryName}
        </button>
      ))}
    </div>
  );
};

export default MenuSidebar;
