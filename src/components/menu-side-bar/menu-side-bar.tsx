import React from "react";

interface MenuSidebarProps {
  selectedCategory: string;
  onCategorySelect: (category: string) => void;
}

const MenuSidebar: React.FC<MenuSidebarProps> = ({
  selectedCategory,
  onCategorySelect,
}) => {
  const categories = [
    "Assorted Packages",
    "Wraps",
    "Salads",
    "Drinks",
    "Sides",
    "Desserts",
  ];

  return (
    <div className="flex w-full flex-row md:flex-col gap-2 overflow-x-auto scrollbar-thumb-rounded-full scrollbar-track-rounded-full scrollbar scrollbar-thumb-primary scrollbar-h-2 scrollbar-track-slate-300 ">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onCategorySelect(category)}
          className={`text-left text-sm md:text-base py-2 px-4 rounded-md transition-colors ${
            selectedCategory === category
              ? "bg-secondary text-white"
              : "hover:bg-gray-100"
          }`}
        >
          {category}
        </button>
      ))}
    </div>
  );
};

export default MenuSidebar;
