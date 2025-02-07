"use client";
import MenuItemCard from "@/components/menu-item-card/menu-item-card";
import MenuSidebar from "@/components/menu-side-bar/menu-side-bar";
import OrderDetails from "@/components/order-details/order-details";
import React, { useState } from "react";

const Menu = () => {
  const [selectedCategory, setSelectedCategory] = useState("Assorted Packages");

  return (
    <main className="max-w-screen-2xl mx-auto pb-14">
      <OrderDetails />
      <div className="flex h-full w-full">
        <div className="flex-[0.3] h-screen sticky top-20 self-start p-4 border-r-2 border-gray-200">
          <MenuSidebar
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
          />
        </div>

        <div className="flex flex-col flex-1 w-fit p-4 gap-6">
          <div className="flex flex-col font-inter">
            <div className="self-start font-montserrat text-2xl font-medium">
              {selectedCategory}
            </div>
            <div className="text-base font-normal">
              Discover our curated selections, offering convenient assortments
              of wraps, snacks, and combos, perfect for groups of any size.
              Complete your meal with refreshing drinks like fresh-brewed iced
              tea or lemonade.
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {[...Array(30)].map((_, index) => (
              <MenuItemCard key={index} />
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};

export default Menu;
