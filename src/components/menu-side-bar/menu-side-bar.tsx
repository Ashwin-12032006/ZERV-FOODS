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
    <div className="flex flex-col gap-2">
      {categories.map((category) => (
        <button
          key={category}
          onClick={() => onCategorySelect(category)}
          className={`text-left py-2 px-4 rounded-md transition-colors ${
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
