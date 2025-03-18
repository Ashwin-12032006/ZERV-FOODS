"use client";
import MenuItemCard from "@/components/menu-item-card/menu-item-card";
import MenuSidebar from "@/components/menu-side-bar/menu-side-bar";
import ItemDetailsModal from "@/components/modals/item-details-view-modal";
import OrderDetails from "@/components/order-details/order-details";
import SkeletonOrderDetails from "@/components/skeletons/skeleton-order-details";
import { IBranch } from "@/interfaces/branch.interface";
import { MenuService } from "@/services/menu.service";
import { UserService } from "@/services/user.service";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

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

  // Update to use dynamic categories
  const [categories, setCategories] = useState<ICategory[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isItemDetailsModal, setItemDetailsModal] = useState(false);
  const [selectedBranch, setSelectedBranch] = useState<IBranch | null>(null);
  const queryClient = useQueryClient();
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoadingProducts, setIsLoadingProducts] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Query to fetch branch details
  const { data: branchData, isLoading: branchLoading } = useQuery({
    queryKey: ["branch", branchId],
    queryFn: () => {
      console.log("Fetching branch data for branchId:", branchId);
      return branchId ? MenuService.getBranchById(branchId) : null;
    },
    enabled: !!branchId,
  });

  useEffect(() => {
    if (branchData) {
      console.log("Branch data loaded:", branchData);
      setSelectedBranch(branchData);
    }
  }, [branchData]);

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
  const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
    queryKey: ["categories", branchId],
    queryFn: () =>
      branchId ? MenuService.getCategoriesByBranchId(branchId) : null,
    enabled: !!branchId,
  });

  // Set categories and default selected category when data is loaded
  useEffect(() => {
    if (categoriesData?.data && categoriesData.data.length > 0) {
      setCategories(categoriesData.data);
      // Set the first category as selected by default
      setSelectedCategory(categoriesData.data[0].categoryName);
      setSelectedCategoryId(categoriesData.data[0].categoryId);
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

  return (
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
        <div className="flex flex-col flex-1 w-fit p-4 gap-6">
          <div className="flex flex-col font-inter">
            <div className="self-start font-montserrat text-xl md:text-2xl font-medium">
              {selectedCategory}
            </div>
            <div className="text-sm md:text-base font-normal">
              {categories.find((cat) => cat.categoryName === selectedCategory)
                ?.description ||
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

          {isLoadingProducts || menuLoading ? (
            <div className="text-center py-8">Loading menu items...</div>
          ) : menuError ? (
            <div className="text-center py-8 text-red-500">
              Error loading menu. Please try again.
            </div>
          ) : (
            <>
              {/* Display total items count */}
              {products.length > 0 && (
                <div className="text-sm text-gray-600 mb-2">
                  Found {products.length} item(s) in this category
                </div>
              )}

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
                          setSelectedProduct(product);
                          setItemDetailsModal(true);
                        }}
                      />
                    );
                  })
                ) : (
                  <div className="col-span-2 text-center py-8">
                    No products found for this category
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </div>
      <ItemDetailsModal
        open={isItemDetailsModal}
        onOpenChange={setItemDetailsModal}
        product={selectedProduct}
        branchId={branchId!}
      />
    </main>
  );
};

export default Menu;
