"use client";
import MenuItemCard from "@/components/menu-item-card/menu-item-card";
import MenuSidebar from "@/components/menu-side-bar/menu-side-bar";
import ItemDetailsModal from "@/components/modals/item-details-view-modal";
import OrderDetails from "@/components/order-details/order-details";
import { IBranch } from "@/interfaces/branch.interface";
import { BranchService } from "@/services/branch.service";
import { MenuService, CategoryResponse } from "@/services/menu.service";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

// Add interface for category data
interface ICategory {
  _id: string;
  categoryName: string;
  description: string;
  items: Array<{itemId: string; itemName: string}>;
  locations: Array<{branchId: string; branchName: string}>;
  sequence: number;
  isAvailable: boolean;
  categoryId: string;
}

const Menu = () => {
  const searchParams = useSearchParams();
  const branchId = searchParams.get("branchId");

  // Update to use dynamic categories
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isItemDetailsModal, setItemDetailsModal] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<IBranch | null>(null);
  const queryClient = useQueryClient();

  // Query to fetch branch details
  const { isLoading: branchLoading } = useQuery({
    queryKey: ["branch", branchId],
    queryFn: () => (branchId ? BranchService.getBranchById(branchId) : null),
    enabled: !!branchId,
  });

  // Handle success separately
  useEffect(() => {
    const branchData = queryClient.getQueryData<{ data: IBranch }>(["branch", branchId]);
    if (branchData?.data) {
      setSelectedBranch(branchData.data);
    }
  }, [branchId, queryClient]);

  // Query for menu items based on selected branch
  const {
    data: menuData,
    isLoading: menuLoading,
    error: menuError,
  } = useQuery({
    queryKey: ["branchMenu", branchId],
    queryFn: () => (branchId ? MenuService.getMenuByBranchId(branchId) : null),
    enabled: !!branchId, // Only run query when a branch ID is available
  });

  // Default branch ID to fetch menu when page loads (if no branch is selected)
  useEffect(() => {
    // If no branch ID in URL, you could redirect to branch selection
    // or use a default branch ID
    if (!branchId) {
      console.log(
        "No branch selected. Consider redirecting to branch selection."
      );
    }
  }, [branchId]);

  // Update query for categories to use the service
  const {
    data: categoriesData,
    isLoading: categoriesLoading,
  } = useQuery({
    queryKey: ["categories", branchId],
    queryFn: () => (branchId ? MenuService.getCategoriesByBranchId(branchId) : null),
    enabled: !!branchId,
  });

  // Set categories and default selected category when data is loaded
  useEffect(() => {
    if (categoriesData?.data && categoriesData.data.length > 0) {
      setCategories(categoriesData.data);
      // Set the first category as selected by default
      setSelectedCategory(categoriesData.data[0].categoryName);
    }
  }, [categoriesData]);

  return (
    <main className="max-w-screen-2xl space-y-4 mx-auto pb-14 mt-4">
      <OrderDetails />
      <div className="flex flex-col md:flex-row h-full w-full">
        <aside className="flex-0 w-full md:flex-[0.3] h-full md:h-screen relative md:sticky top-0 md:top-20 self-start p-4 border-transparent md:border-r-2 md:border-zinc-200">
          <MenuSidebar
            categories={categories}
            selectedCategory={selectedCategory}
            onCategorySelect={setSelectedCategory}
            isLoading={categoriesLoading}
          />
        </aside>
        <div className="flex flex-col flex-1 w-fit p-4 gap-6">
          <div className="flex flex-col font-inter">
            <div className="self-start font-montserrat text-xl md:text-2xl font-medium">
              {selectedCategory}
            </div>
            <div className="text-sm md:text-base font-normal">
              {categories.find(cat => cat.categoryName === selectedCategory)?.description || 
              "Discover our curated selections, offering convenient assortments of wraps, snacks, and combos, perfect for groups of any size."}
            </div>
            {branchLoading ? (
              <div className="mt-2 p-2 bg-gray-100 rounded-md">
                Loading branch details...
              </div>
            ) : selectedBranch ? (
              <div className="mt-2 p-2 bg-primary/10 rounded-md">
                <p className="font-medium">
                  Selected Branch: {selectedBranch.name}
                </p>
                <p className="text-sm">{selectedBranch.address}</p>
              </div>
            ) : (
              <div className="mt-2 p-2 bg-yellow-100 rounded-md">
                <p>
                  No branch selected. Please select a branch to view the menu.
                </p>
              </div>
            )}
          </div>

          {menuLoading ? (
            <div className="text-center py-8">Loading menu items...</div>
          ) : menuError ? (
            <div className="text-center py-8 text-red-500">
              Error loading menu. Please try again.
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {menuData?.data?.items && menuData.data.items.length > 0
                ? menuData.data.items.map((item, index) => (
                    <MenuItemCard
                      key={item._id || index}
                      item={item}
                      onPressCard={() => {
                        setItemDetailsModal(true);
                      }}
                    />
                  ))
                : [...Array(31)].map((_, index) => (
                    <MenuItemCard
                      key={index}
                      onPressCard={() => {
                        setItemDetailsModal(true);
                      }}
                    />
                  ))}
            </div>
          )}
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
