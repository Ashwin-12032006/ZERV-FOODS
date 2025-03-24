"use client";
import MenuItemCard from "@/components/menu-item-card/menu-item-card";
import MenuSidebar from "@/components/menu-side-bar/menu-side-bar";
import OrderDetails from "@/components/order-details/order-details";
import OrderNowModal from "@/components/modals/order-now-modal";
import SkeletonOrderDetails from "@/components/skeletons/skeleton-order-details";
import SkeletonMenuItem from "@/components/skeletons/skeleton-menu-item";
import { IBranch } from "@/interfaces/branch.interface";
import { MenuService } from "@/services/menu.service";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { openItemDetailsModal } from "@/store/slices/modal.slice";
import { Sandwich } from "lucide-react";
import NoData from "@/components/empty-states/no-data";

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

// Add interface for API response
interface Product {
  _id: string;
  restaurantId: string;
  locations: { branchId: string; branchName: string }[];
  categories: { categoryId: string; categoryName: string }[];
  productName: string;
  description: string;
  price: number;
  imageUrl: string;
  modifierGroups: { modifierGroupId: string; modifierGroupName: string }[];
  dietaryOptions: { dietaryOptionId: string; dietaryOptionName: string }[];
  isFeatured: boolean;
  isAvailable: boolean;
  isDeleted: boolean;
  productId: string;
  createdAt: string;
  updatedAt: string;
  __v: number;
}

// Update the item interface to match what MenuItemCard expects
interface IMenuItem {
  _id: string;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  isAvailable: boolean;
  dietaryOptions: string[];
  productId: string;
  isFeatured: boolean;
}

const Menu = () => {
  const searchParams = useSearchParams();
  const branchId = searchParams.get("branchId");
  console.log("Branch ID:", branchId);

  const dispatch = useDispatch();

  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [hasModalBeenShown, setHasModalBeenShown] = useState(false);

  const orderType = useSelector((state: any) => state.order.orderType);

  useEffect(() => {
    if (!hasModalBeenShown && (!branchId || !orderType)) {
      setIsOrderModalOpen(true);
      setHasModalBeenShown(true);
    }
  }, [branchId, orderType, hasModalBeenShown]);

  const handleModalOpenChange = (open: boolean) => {
    setIsOrderModalOpen(open);
    if (!open) {
      setHasModalBeenShown(true);
    }
  };

  // Update to use dynamic categories
  const [categories, setCategories] = useState<any[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [selectedBranch, setSelectedBranch] = useState<IBranch | null>(null);
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);

  // Query to fetch branch details
  const { data: branchData, isLoading: branchLoading } = useQuery({
    queryKey: ["branch", branchId],
    queryFn: () => {
      console.log("Fetching branch data for branchId:", branchId);
      return branchId ? MenuService.getBranchById(branchId) : null;
    },
    enabled: !!branchId,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (branchData) {
      console.log("Branch data loaded:", branchData);
      setSelectedBranch(branchData);
    }
  }, [branchData]);

  // Query for menu items based on selected branch
  const { isLoading: menuLoading, error: menuError } = useQuery({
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
  const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
    queryKey: ["categories", branchId],
    queryFn: () =>
      branchId ? MenuService.getCategoriesByBranchId(branchId) : null,
    enabled: !!branchId,
    refetchOnWindowFocus: false,
  });

  // Set categories and default selected category when data is loaded
  useEffect(() => {
    console.log("The categories data is:", categoriesData?.data?.items);
    if (categoriesData?.data?.items && categoriesData.data.items.length > 0) {
      setCategories(categoriesData?.data?.items);
      setSelectedCategory(categoriesData.data.items[0].categoryName);
      setSelectedCategoryId(categoriesData.data.items[0].categoryId);
    }
  }, [categoriesData]);

  // Update the useEffect that fetches products to use the MenuService
  useEffect(() => {
    const fetchProductsByCategory = async () => {
      if (!branchId || !selectedCategoryId) return;

      setIsLoadingProducts(true);
      try {
        const response = await MenuService.getProductsByBranchAndCategory(
          branchId,
          selectedCategoryId
        );
        if (response && response.data) {
          setProducts(response.data.items);
        }
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setIsLoadingProducts(false);
      }
    };

    fetchProductsByCategory();
  }, [branchId, selectedCategoryId]);

  // Handle category selection
  const handleCategorySelect = (categoryName: string) => {
    setSelectedCategory(categoryName);
    const category = categories.find(
      (cat) => cat.categoryName === categoryName
    );
    if (category) {
      setSelectedCategoryId(category.categoryId);
    }
  };

  // Handle branch selection from modal
  const handleBranchSelect = (branch: IBranch) => {
    setSelectedBranch(branch);
  };

  return (
    <>
      <main className="max-w-screen-2xl space-y-4 mx-auto pb-14 mt-4">
        {branchLoading ? (
          <SkeletonOrderDetails />
        ) : (
          selectedBranch && <OrderDetails selectedBranch={selectedBranch} />
        )}
        <div className="flex flex-col md:flex-row h-full w-full">
          <aside className="flex-0 w-full md:flex-[0.3] h-full md:h-screen relative md:sticky top-0 md:top-20 self-start p-4 border-transparent md:border-r-2 md:border-zinc-200">
            <MenuSidebar
              categories={categories}
              selectedCategory={selectedCategory}
              onCategorySelect={handleCategorySelect}
              isLoading={categoriesLoading}
            />
          </aside>
          <div className="flex flex-col flex-1 w-full md:w-fit p-4 gap-6">
            <div className="flex flex-col font-inter">
              <div className="self-start font-montserrat text-xl md:text-2xl font-medium">
                {selectedCategory}
              </div>
              <div className="text-sm md:text-base font-normal">
                {categories.find((cat) => cat.categoryName === selectedCategory)
                  ?.description || ""}
              </div>
            </div>

            {isLoadingProducts || menuLoading ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {[...Array(4)].map((_, index) => (
                  <SkeletonMenuItem key={index} />
                ))}
              </div>
            ) : menuError ? (
              <div className="text-center py-8 text-red-500">
                Error loading menu. Please try again.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {products.length > 0 ? (
                  products.map((product, index) => {
                    const menuItem: IMenuItem = {
                      _id: product._id,
                      name: product.productName,
                      description: product.description,
                      price: product.price,
                      imageUrl: product.imageUrl,
                      isAvailable: product.isAvailable,
                      dietaryOptions: product.dietaryOptions.map(
                        (option) => option.dietaryOptionName
                      ),
                      productId: product.productId,
                      isFeatured: product.isFeatured,
                    };

                    return (
                      <MenuItemCard
                        key={product._id || index}
                        item={menuItem}
                        branchId={branchId!}
                        onPressCard={() => {
                          dispatch(
                            openItemDetailsModal({
                              productId: product.productId,
                              branchId: branchId!,
                            })
                          );
                        }}
                      />
                    );
                  })
                ) : (
                  <div className="col-span-2 flex flex-col items-center justify-center gap-2 text-center font-montserrat py-24 text-zinc-400">
                    <NoData text="It seems our menu is on a diet today!" />
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <OrderNowModal
        open={isOrderModalOpen}
        onOpenChange={handleModalOpenChange}
        onSelectBranch={handleBranchSelect}
      />
    </>
  );
};

export default Menu;
