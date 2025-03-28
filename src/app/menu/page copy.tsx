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

// Add new interface for combined category and items
interface CategoryWithItems {
  categoryName: string;
  description: string;
  categoryId: string;
  items: IMenuItem[];
}

const Menu = () => {
  const searchParams = useSearchParams();
  const branchId = searchParams.get("branchId");
  console.log("Branch ID:", branchId);

  const dispatch = useDispatch();

  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [hasModalBeenShown, setHasModalBeenShown] = useState(false);

  const orderType = useSelector((state: any) => state?.order?.orderType);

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

  // Add new state for combined data
  const [categorizedProducts, setCategorizedProducts] = useState<
    CategoryWithItems[]
  >([]);
  const [visibleCategories, setVisibleCategories] = useState<number>(2); // Show first 2 categories initially

  // Add refs to track category sections for scroll spy
  const [categoryRefs, setCategoryRefs] = useState({});

  // New state for search text and search bar expansion on small devices
  const [searchText, setSearchText] = useState("");
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);

  // Function to create refs for each category section
  const createCategoryRef = (categoryId) => (element) => {
    if (element && !categoryRefs[categoryId]) {
      setCategoryRefs((prev) => ({
        ...prev,
        [categoryId]: element,
      }));
    }
  };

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

  // Replace the direct fetch query with the service method
  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ["branchProducts", branchId],
    queryFn: () =>
      branchId ? MenuService.getProductsByBranchAvailability(branchId) : null,
    enabled: !!branchId,
    refetchOnWindowFocus: false,
  });

  // Replace the existing products useEffect with this one
  useEffect(() => {
    if (productsData?.data?.items && categoriesData?.data?.items) {
      const itemsArray = productsData.data.items;

      const itemsMap = new Map();

      itemsArray.forEach((item) => {
        itemsMap.set(item?.productId, item);
      });

      const categoriesMap = {};
      const categorizedData = [];
      categoriesData.data.items.forEach((category) => {
        if (category?.items.length > 0) {
          if (!categoriesMap[category?.categoryId]) {
            categoriesMap[category?.categoryId] = {
              categoryName: category?.categoryName,
              description: category?.description,
              categoryId: category?.categoryId,
              items: [],
            };
          }
          category.items.forEach((itemId) => {
            const item = itemsMap.get(itemId);
            if (item) {
              categoriesMap[category?.categoryId].items.push(item);
            }
          });

          categorizedData.push(categoriesMap[category?.categoryId]);
        }
      });

      console.log("Categories with their items:");
      Object.values(categoriesMap).forEach((category, index) => {
        console.log(`Category ${index + 1}:`, {
          name: category.categoryName,
          description: category.description,
          itemCount: category.items.length,
          items: category.items,
        });
      });
      console.log(categorizedData, "categorizedData");
      setCategorizedProducts(
        categorizedData.filter((category) => category.items.length > 0)
      );
    }
  }, [productsData, categoriesData]);

  // Update scroll handler for scroll-spy behavior with debounce
  useEffect(() => {
    let scrollTimeout = null;

    const handleScroll = () => {
      // Load more categories when near bottom
      if (
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 500
      ) {
        setVisibleCategories((prev) =>
          Math.min(prev + 1, categorizedProducts.length)
        );
      }

      // Clear the previous timeout to reset the timer
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }

      // Set a new timeout to update the category after scrolling stops
      scrollTimeout = setTimeout(() => {
        // Scroll spy - find which category is currently in view
        if (Object.keys(categoryRefs).length > 0) {
          let foundCategory = null;
          let smallestDistance = Infinity;

          // Find the category closest to the top of the viewport
          for (const [categoryId, ref] of Object.entries(categoryRefs)) {
            const element = ref;
            if (element) {
              const { top } = element.getBoundingClientRect();
              const distanceFromTop = Math.abs(top - 100); // 100px offset for better UX

              if (top < 300 && distanceFromTop < smallestDistance) {
                smallestDistance = distanceFromTop;
                foundCategory = categories.find(
                  (cat) => cat.categoryId === categoryId
                );
              }
            }
          }

          // Update selected category if a new one is found
          if (
            foundCategory &&
            foundCategory.categoryName !== selectedCategory
          ) {
            setSelectedCategory(foundCategory.categoryName);
            setSelectedCategoryId(foundCategory.categoryId);
          }
        }
      }, 150); // 150ms delay after scrolling stops
    };

    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      // Clear any pending timeout when component unmounts
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }
    };
  }, [categorizedProducts.length, categoryRefs, categories, selectedCategory]);

  // Handle category selection with scroll behavior
  const handleCategorySelect = (categoryName) => {
    setSelectedCategory(categoryName);
    const category = categories.find(
      (cat) => cat.categoryName === categoryName
    );
    if (category) {
      setSelectedCategoryId(category.categoryId);

      // Scroll to the selected category section
      const ref = categoryRefs[category.categoryId];
      if (ref) {
        ref.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }
    }
  };

  // Handle branch selection from modal
  const handleBranchSelect = (branch: IBranch) => {
    setSelectedBranch(branch);
  };

  // Compute filtered categories based on search text
  const filteredCategories = searchText
    ? categorizedProducts
        .map((category) => {
          const filteredItems = category.items.filter((item) =>
            item.productName.toLowerCase().includes(searchText.toLowerCase())
          );
          return { ...category, items: filteredItems };
        })
        .filter((category) => category.items.length > 0)
    : categorizedProducts;

  return (
    <>
      <main className="max-w-screen-2xl space-y-4 mx-auto pb-14 mt-4">
        {branchLoading ? (
          <SkeletonOrderDetails />
        ) : (
          selectedBranch && <OrderDetails selectedBranch={selectedBranch} />
        )}
        <div className="flex flex-col md:flex-row h-full w-full">
          <aside className="flex-0 w-full md:flex-[0.3] md:max-h-[calc(100vh-80px)] md:sticky top-20 self-start p-4 border-transparent md:border-r-2 md:border-zinc-200 overflow-y-auto">
            {/* New sticky search container in sidebar */}
            <div className="sticky top-0 z-10 bg-white p-2 border-b">
              <div className="md:hidden">
                {isSearchExpanded ? (
                  <div className="flex items-center">
                    <input
                      type="text"
                      value={searchText}
                      onChange={(e) => setSearchText(e.target.value)}
                      placeholder="Search items"
                      className="flex-1 border border-gray-300 rounded p-2"
                    />
                    <button
                      onClick={() => {
                        setIsSearchExpanded(false);
                        setSearchText("");
                      }}
                      className="ml-2 text-red-500"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => setIsSearchExpanded(true)}
                    className="p-2 border border-gray-300 rounded"
                  >
                    🔍
                  </button>
                )}
              </div>
              <div className="hidden md:block">
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search items"
                  className="w-full border border-gray-300 rounded p-2"
                />
              </div>
            </div>
            <MenuSidebar
              categories={categories}
              selectedCategory={selectedCategory}
              onCategorySelect={handleCategorySelect}
              isLoading={categoriesLoading}
            />
          </aside>
          <div className="flex flex-col flex-1 w-full md:w-fit p-4 gap-6 overflow-y-auto">
            {productsLoading || menuLoading ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {[...Array(4)].map((_, index) => (
                  <SkeletonMenuItem key={index} />
                ))}
              </div>
            ) : menuError ? (
              <div className="text-center py-8 text-red-500">
                Error loading menu. Please try again.
              </div>
            ) : filteredCategories && filteredCategories.length > 0 ? (
              // if searchText exists, show all results otherwise respect visibleCategories
              (searchText
                ? filteredCategories
                : filteredCategories.slice(0, visibleCategories)
              ).map((category) => (
                <div
                  key={category.categoryId}
                  className="space-y-6"
                  ref={createCategoryRef(category.categoryId)}
                  id={`category-${category.categoryId}`}
                >
                  <div className="flex flex-col font-inter">
                    <div className="self-start font-montserrat text-xl md:text-2xl font-medium">
                      {category.categoryName}
                    </div>
                    <div className="text-sm md:text-base font-normal">
                      {category.description}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {category.items && category.items.length > 0 ? (
                      category.items.map((item) => (
                        <MenuItemCard
                          key={item._id}
                          item={{
                            ...item,
                            name: item.productName, // Map productName to name
                            dietaryOptions:
                              item.dietaryOptions?.map(
                                (d) => d.dietaryOptionName
                              ) || [],
                          }}
                          branchId={branchId!}
                          onPressCard={() => {
                            dispatch(
                              openItemDetailsModal({
                                productId: item.productId,
                                branchId: branchId!,
                              })
                            );
                          }}
                        />
                      ))
                    ) : (
                      <div className="col-span-2 flex flex-col items-center justify-center gap-2 text-center font-montserrat py-24 text-zinc-400">
                        <NoData text="No items in this category" />
                      </div>
                    )}
                  </div>
                </div>
              ))
            ) : (
              <div className="col-span-2 flex flex-col items-center justify-center gap-2 text-center font-montserrat py-24 text-zinc-400">
                <NoData text="No menu items available" />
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
