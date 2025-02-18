"use client";
import MenuItemCard from "@/components/menu-item-card/menu-item-card";
import MenuSidebar from "@/components/menu-side-bar/menu-side-bar";
import ItemDetailsModal from "@/components/modals/item-details-view-modal";
import OrderDetails from "@/components/order-details/order-details";
import React, { useState } from "react";

const Menu = () => {
  const [selectedCategory, setSelectedCategory] = useState("Assorted Packages");
  const [isItemDetailsModal, setItemDetailsModal] = useState(false);
  return (
    <main className="max-w-screen-2xl space-y-4 mx-auto pb-14 mt-4">
      <OrderDetails />
      <div className="flex flex-col md:flex-row h-full w-full">
        <aside className="flex-0 w-full md:flex-[0.3] h-full md:h-screen relative md:sticky top-0 md:top-20 self-start p-4 border-transparent md:border-r-2 md:border-zinc-200">
          <MenuSidebar
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
          />
        </aside>
        <div className="flex flex-col flex-1 w-fit p-4 gap-6">
          <div className="flex flex-col font-inter">
            <div className="self-start font-montserrat text-xl md:text-2xl font-medium">
              {selectedCategory}
            </div>
            <div className="text-sm md:text-base font-normal">
              Discover our curated selections, offering convenient assortments
              of wraps, snacks, and combos, perfect for groups of any size.
              Complete your meal with refreshing drinks like fresh-brewed iced
              tea or lemonade.
            </div>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {[...Array(31)].map((_, index) => (
              <MenuItemCard
                key={index}
                onPressCard={() => {
                  setItemDetailsModal(true);
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <ItemDetailsModal
        open={isItemDetailsModal}
        onOpenChange={setItemDetailsModal}
      />
    </main>
  );
};

export default Menu;
