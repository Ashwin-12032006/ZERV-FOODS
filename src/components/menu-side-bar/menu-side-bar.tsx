import React, { useEffect, useRef } from "react";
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
  const containerRef = useRef<HTMLDivElement>(null);
  const categoryRefs = useRef<{ [key: string]: HTMLButtonElement }>({});

  useEffect(() => {
    const selectedButton = categoryRefs.current[selectedCategory];

    if (containerRef.current && selectedButton) {
      const container = containerRef.current;
      const button = selectedButton;

      const containerLeft = container.scrollLeft;
      const containerWidth = container.clientWidth;
      const buttonLeft = button.offsetLeft;
      const buttonWidth = button.clientWidth;

      const isButtonVisible =
        buttonLeft >= containerLeft &&
        buttonLeft + buttonWidth <= containerLeft + containerWidth;

      if (!isButtonVisible) {
        const scrollLeft = buttonLeft - containerWidth / 2 + buttonWidth / 2;

        container.scrollTo({
          left: scrollLeft,
          behavior: "smooth",
        });
      }
    }
  }, [selectedCategory]);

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
    <div
      ref={containerRef}
      className="flex w-full flex-row py-4 md:py-2 md:flex-col gap-2 
        overflow-x-auto md:overflow-y-auto md:h-[70vh] scrollbar
        scrollbar-thumb-rounded-full scrollbar-track-rounded-full  
        scrollbar-thumb-zinc-400 scrollbar-h-1 md:scrollbar-w-1"
      aria-label="Menu categories"
    >
      {categories.map((category) => {
        if (
          category.categoryId === "featured-items" ||
          category.categoryId === "discount" ||
          (category.items && category.items.length > 0)
        ) {
          return (
            <button
              key={category._id}
              ref={(el) => {
                if (el) categoryRefs.current[category.categoryName] = el;
              }}
              onClick={() => onCategorySelect(category.categoryName)}
              className={`text-left text-sm md:text-base py-2 px-4 rounded-md transition-colors text-nowrap ${
                selectedCategory === category.categoryName
                  ? "bg-secondary text-white"
                  : "hover:bg-gray-100"
              }`}
              aria-current={
                selectedCategory === category.categoryName ? "true" : "false"
              }
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onCategorySelect(category.categoryName);
                }
              }}
            >
              {category.categoryName}
            </button>
          );
        }
        return null;
      })}
    </div>
  );
};

export default MenuSidebar;
