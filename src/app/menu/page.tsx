"use client";
import MenuItemCard from "@/components/menu-item-card/menu-item-card";
import MenuSidebar from "@/components/menu-side-bar/menu-side-bar";
import OrderDetails from "@/components/order-details/order-details";
import OrderNowModal from "@/components/modals/order-now-modal";
import SkeletonOrderDetails from "@/components/skeletons/skeleton-order-details";
import SkeletonMenuItem from "@/components/skeletons/skeleton-menu-item";
import { IBranch } from "@/interfaces/branch.interface";
import { MenuService } from "@/services/menu.service";
import { CouponService, ICoupon, ProductWithBOGO } from "@/services/coupon.service";
import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import { useDispatch, useSelector } from "react-redux";
import { openItemDetailsModal } from "@/store/slices/modal.slice";
import NoData from "@/components/empty-states/no-data";
import { X, Search, ShoppingBag } from "lucide-react";
import CouponsMenuSlider from "@/components/coupons/coupons-menu-slider";
import DietaryFilter from "@/components/dietary-filter/dietary-filter";
import SignInModal from "@/components/modals/auth-modals/sign-in-modal";
import CartModal from "@/components/modals/cart-modal";

import { Switch } from "@/components/ui/switch";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import AboutUs from "@/components/menu/about-us";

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
  bogoOffer?: ProductWithBOGO['bogoOffer'];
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

  const dispatch = useDispatch();
  const user = useSelector((state: any) => state?.system?.user);
  const userId = useSelector((state: any) => state.system.user?.user?.userId);
  const isAuthenticated = useSelector((state: any) => state?.system?.user?.isAuthenticated);

  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const selectedBranchId = useSelector((state: any) => state?.order?.selectedBranchData?.branchId);
  const cart = useSelector((state: any) => state?.order?.cart);

  // Calculate total cart quantity
  const getCartQuantity = () => {
    if (!cart?.items) return 0;
    return Object.values(cart.items).reduce((total: number, item: any) => {
      return total + (item.quantity || 0);
    }, 0);
  };

  const cartQuantity = getCartQuantity();

  // Only show modal if there's no branchId in URL AND no branch selected in Redux
  useEffect(() => {
    if (!branchId && !selectedBranchId) {
      setIsOrderModalOpen(true);
    }
  }, [branchId, selectedBranchId]);

  const handleModalOpenChange = (open: boolean) => {
    setIsOrderModalOpen(open);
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
  const categoryRefs = useRef<{ [key: string]: HTMLDivElement | null }>({});

  // Add a ref for the scrollable container holding the menu items
  const contentContainerRef = useRef<HTMLDivElement>(null);

  // Ref for the two-column menu row (used for scroll jail)
  const menuRowRef = useRef<HTMLDivElement>(null);

  // Ref for the "Explore Menu" title — the scroll lock triggers when THIS hits the header
  const exploreTitleRef = useRef<HTMLDivElement>(null);

  // Function to create refs for each category section
  const createCategoryRef = (categoryId) => (element) => {
    if (element) {
      categoryRefs.current[categoryId] = element;
    }
  };

  // Add new states for search text and search expansion
  const [searchText, setSearchText] = useState("");
  const [showNonVegOnly, setShowNonVegOnly] = useState(false);
  const [isSearchExpanded, setIsSearchExpanded] = useState(false);

  // Mobile search state
  const [showMobileSearch, setShowMobileSearch] = useState(false);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const mobileCategoryContainerRef = useRef<HTMLDivElement>(null);
  const mobileCategoryRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({});

  // Move dietary filter state here
  const [selectedDietaryOptions, setSelectedDietaryOptions] = useState<
    { _id: string; dietaryOptionName: string; dietaryOptionId: string }[]
  >([]);

  // Add state for active tab (Menu vs About)
  const [activeTab, setActiveTab] = useState<'menu' | 'about'>('menu');

  // Focus mobile search input when expanded
  useEffect(() => {
    if (showMobileSearch && mobileSearchInputRef.current) {
      mobileSearchInputRef.current.focus();
    }
  }, [showMobileSearch]);

  // Auto-scroll mobile category tabs when selected category changes
  useEffect(() => {
    const container = mobileCategoryContainerRef.current;
    const selectedButton = mobileCategoryRefs.current[selectedCategory];

    if (container && selectedButton) {
      const containerRect = container.getBoundingClientRect();
      const buttonRect = selectedButton.getBoundingClientRect();

      // Calculate if button is fully visible
      const isFullyVisible =
        buttonRect.left >= containerRect.left &&
        buttonRect.right <= containerRect.right;

      if (!isFullyVisible) {
        // Scroll to center the button in the container
        const scrollLeft = selectedButton.offsetLeft - (container.clientWidth / 2) + (selectedButton.clientWidth / 2);
        container.scrollTo({
          left: scrollLeft,
          behavior: 'smooth'
        });
      }
    }
  }, [selectedCategory]);

  // Compute filtered categories based on search text and dietary filter
  const filteredCategories = searchText
    ? categorizedProducts
      .map((category) => {
        // Always include Discount category regardless of search
        if (category.categoryId === "discount") {
          return category;
        }

        // Filter items by search text and dietary filter for other categories
        let filteredItems = category.items.filter((item) =>
          item.productName.toLowerCase().includes(searchText.toLowerCase())
        );
        if (selectedDietaryOptions.length > 0) {
          filteredItems = filteredItems.filter((item) =>
            selectedDietaryOptions.some((opt) =>
              Array.isArray(item.dietaryOptions) &&
              item.dietaryOptions.includes(opt.dietaryOptionName)
            )
          );
        }
        // Filter by Non-Veg if enabled (Exclude Vegetarian/Vegan)
        if (showNonVegOnly) {
          filteredItems = filteredItems.filter((item) =>
            !item.dietaryOptions.some((opt) => opt === "Vegetarian" || opt === "Vegan")
          );
        }

        return { ...category, items: filteredItems };
      })
      .filter((category) => category.categoryId === "discount" || category.items.length > 0)
    : categorizedProducts
      .map((category) => {
        // Always include Discount category regardless of dietary filter
        if (category.categoryId === "discount") {
          return category;
        }

        let filteredItems = category.items;
        if (selectedDietaryOptions.length > 0) {
          filteredItems = filteredItems.filter((item) =>
            selectedDietaryOptions.some((opt) =>
              Array.isArray(item.dietaryOptions) &&
              item.dietaryOptions.includes(opt.dietaryOptionName)
            )
          );
        }

        // Filter by Non-Veg if enabled (Exclude Vegetarian/Vegan)
        if (showNonVegOnly) {
          filteredItems = filteredItems.filter((item) =>
            !item.dietaryOptions.some((opt) => opt === "Vegetarian" || opt === "Vegan")
          );
        }

        return { ...category, items: filteredItems };
      })
      .filter((category) => category.categoryId === "discount" || category.items.length > 0);

  // Query to fetch branch details
  const { data: branchData, isLoading: branchLoading } = useQuery({
    queryKey: ["branch", branchId],
    queryFn: () => {
      return branchId ? MenuService.getBranchById(branchId) : null;
    },
    enabled: !!branchId,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (branchData) {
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
      // Code continues...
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

  // Update the categories useEffect
  useEffect(() => {
    if (categoriesData?.data?.items && categoriesData.data.items.length > 0) {
      const featuredCategory = {
        _id: "featured-items",
        categoryName: "Most Ordered",
        description: "A selection of dishes our customers love the most.",
        categoryId: "featured-items",
        items: [],
        sequence: -1, // This ensures it appears first
      };

      // Filter categories to only include those with items
      const categoriesWithItems = categoriesData.data.items
        .filter((category) => category?.items && category.items.length > 0)
        // Client-side ordering by per-branch sequence -> category.sequence -> name
        .sort((a, b) => {
          const findSeq = (c: any) => {
            const loc = (c?.locations || []).find((l: any) => l?.branchId === branchId);
            const locSeq = typeof loc?.sequence === "number" ? loc.sequence : undefined;
            const catSeq = typeof c?.sequence === "number" ? c.sequence : undefined;
            return (locSeq ?? catSeq ?? Number.MAX_SAFE_INTEGER) as number;
          };
          const aSeq = findSeq(a);
          const bSeq = findSeq(b);
          if (aSeq !== bSeq) return aSeq - bSeq;
          return (a?.categoryName || "").localeCompare(b?.categoryName || "");
        });

      setCategories([featuredCategory, ...categoriesWithItems]);
      setSelectedCategory("Most Ordered"); // Make Most Ordered the default selected category
      setSelectedCategoryId("featured-items");
    }
  }, [categoriesData]);

  // Add this query near your other queries (around line 150-200)
  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ["branchProducts", branchId],
    queryFn: () =>
      branchId ? MenuService.getProductsByBranchAvailability(branchId) : null,
    enabled: !!branchId,
    refetchOnWindowFocus: false,
  });

  // Add coupons query here - MOVED BEFORE useEffect
  const { data: couponsData, isLoading: couponsLoading, error: couponsError } = useQuery({
    queryKey: ["coupons", branchId, userId],
    queryFn: () =>
      branchId && userId
        ? CouponService.getAllCoupons(branchId, userId)
        : Promise.resolve({ data: { items: [] } }),
    enabled: !!branchId && !!userId,
    refetchOnWindowFocus: false,
  });

  const coupons: ICoupon[] = couponsData?.data?.items || [];

  // Logic to determine if coupons should be shown
  const shouldShowCoupons = !couponsLoading && !couponsError && coupons.length > 0;

  // Update the useEffect where we process the products and categories
  useEffect(() => {
    if (productsData?.data?.items && categoriesData?.data?.items) {
      const itemsArray = productsData.data.items;
      const itemsMap = new Map();

      // Merge BOGO offer data into products
      itemsArray.forEach((item) => {
        const bogoOffer = CouponService.getProductBOGOOffer(item.productId, coupons);
        const itemWithBogo = {
          ...item,
          bogoOffer,
        };
        itemsMap.set(item?.productId, itemWithBogo);
      });

      const categoriesMap = {};
      const categorizedData = [];

      // Remove Discount category creation - now moved above Explore Menu

      // Create Featured Items category
      const featuredItems = itemsArray.filter((item) => item.isFeatured);
      if (featuredItems.length > 0) {
        categorizedData.push({
          categoryName: "Most Ordered",
          description: "A selection of dishes our customers love the most.",
          categoryId: "featured-items",
          items: featuredItems.map((item) => {
            const bogoOffer = CouponService.getProductBOGOOffer(item.productId, coupons);
            return {
              ...item,
              name: item.productName,
              bogoOffer,
              // Use dietaryOptionName array for filtering
              dietaryOptions: Array.isArray(item.dietaryOptions)
                ? item.dietaryOptions
                  .map((d) =>
                    typeof d === "string"
                      ? d
                      : d?.dietaryOptionName // always use name
                  )
                  .filter(Boolean)
                : [],
            };
          }),
        });
      }

      // Process regular categories in branch-aware sorted order
      const sortedSourceCategories = [...(categoriesData.data.items || [])]
        .sort((a: any, b: any) => {
          const findSeq = (c: any) => {
            const loc = (c?.locations || []).find((l: any) => l?.branchId === branchId);
            const locSeq = typeof loc?.sequence === "number" ? loc.sequence : undefined;
            const catSeq = typeof c?.sequence === "number" ? c.sequence : undefined;
            return (locSeq ?? catSeq ?? Number.MAX_SAFE_INTEGER) as number;
          };
          const aSeq = findSeq(a);
          const bSeq = findSeq(b);
          if (aSeq !== bSeq) return aSeq - bSeq;
          return (a?.categoryName || "").localeCompare(b?.categoryName || "");
        });

      sortedSourceCategories.forEach((category) => {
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
              categoriesMap[category?.categoryId].items.push({
                ...item,
                name: item.productName,
                bogoOffer: item.bogoOffer, // Include BOGO offer data
                dietaryOptions: Array.isArray(item.dietaryOptions)
                  ? item.dietaryOptions
                    .map((d) =>
                      typeof d === "string"
                        ? d
                        : d?.dietaryOptionName // always use name
                    )
                    .filter(Boolean)
                  : [],
              });
            }
          });

          // Only add category if it has items after processing
          if (categoriesMap[category?.categoryId].items.length > 0) {
            categorizedData.push(categoriesMap[category?.categoryId]);
          }
        }
      });

      // BOGO items are now handled within their respective categories

      // Update both states
      setCategorizedProducts(categorizedData);

      // Update categories for the sidebar (preserve computed order)
      const sidebarCategories = categorizedData.map((category, index) => ({
        _id: category.categoryId,
        categoryName: category.categoryName,
        description: category.description,
        categoryId: category.categoryId,
        items: category.items,
        sequence: category.categoryId === "featured-items" ? -1 : index,
      }));

      setCategories(sidebarCategories);

      // Set default selected category - prioritize Featured Items
      if (featuredItems.length > 0) {
        setSelectedCategory("Most Ordered");
        setSelectedCategoryId("featured-items");
      } else if (categorizedData.length > 0) {
        setSelectedCategory(categorizedData[0].categoryName);
        setSelectedCategoryId(categorizedData[0].categoryId);
      }
    }
  }, [productsData, categoriesData, shouldShowCoupons, coupons]) // Added coupons as dependency

  // Update scroll handler for scroll-spy behavior with debounce
  useEffect(() => {
    let scrollTimeout = null;

    const handleScroll = () => {
      // Clear the previous timeout to reset the timer
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }

      // Set a new timeout to update the category after scrolling stops
      scrollTimeout = setTimeout(() => {
        // Scroll spy - find which category is currently in view
        if (Object.keys(categoryRefs.current).length > 0) {
          let foundCategory = null;
          let smallestDistance = Infinity;

          // Find the category closest to the top of the viewport
          for (const [categoryId, ref] of Object.entries(categoryRefs.current)) {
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

    // Also attach scroll listener to the content container if it exists
    const container = contentContainerRef.current;
    if (container) {
      container.addEventListener("scroll", handleScroll);
    }

    return () => {
      window.removeEventListener("scroll", handleScroll);
      if (container) {
        container.removeEventListener("scroll", handleScroll);
      }
      // Clear any pending timeout when component unmounts
      if (scrollTimeout) {
        clearTimeout(scrollTimeout);
      }
    };
  }, [categorizedProducts.length, categories, selectedCategory]);

  // ── Bidirectional Scroll Jail ─────────────────────────────────────────────
  // DOWN: page → trigger hits -48px → lock → content ↓ → bottom → release (once only)
  // UP:   page scrolls up → hits originalLockScrollY → lock → content ↑ → top → full reset
  useEffect(() => {
    const trigger = exploreTitleRef.current;
    const content = contentContainerRef.current;
    if (!trigger || !content) return;

    let isJailed = false;
    let lockScrollY: number | null = null;
    let originalLockScrollY: number | null = null;
    // Prevents re-triggering jail going DOWN after content was fully scrolled
    let downJailDone = false;

    // Pin page while jailed
    const handleWindowScroll = () => {
      if (isJailed && lockScrollY !== null) {
        window.scrollTo({ top: lockScrollY, behavior: 'instant' } as any);
      }
    };

    const handleWheel = (e: WheelEvent) => {

      // ── JAILED ─────────────────────────────────────────────────────────────
      if (isJailed) {
        e.preventDefault();

        if (e.deltaY < 0) {
          // UP while jailed → scroll content up
          if (content.scrollTop <= 0) {
            // Content at top → full reset, page continues up
            isJailed = false;
            lockScrollY = null;
            originalLockScrollY = null;
            downJailDone = false;
            window.scrollBy({ top: e.deltaY, behavior: 'auto' });
          } else {
            content.scrollTop += e.deltaY;
          }
        } else {
          // DOWN while jailed → scroll content down
          const atBottom = content.scrollTop + content.clientHeight >= content.scrollHeight - 4;
          if (atBottom) {
            // Content done — mark DOWN jail as done so it doesn't re-trigger
            isJailed = false;
            lockScrollY = null;
            downJailDone = true; // ← KEY: block further DOWN jail entries
            window.scrollBy({ top: e.deltaY, behavior: 'auto' });
          } else {
            content.scrollTop += e.deltaY;
          }
        }
        return;
      }

      // ── NOT JAILED ─────────────────────────────────────────────────────────
      const rect = trigger.getBoundingClientRect();

      if (e.deltaY > 0) {
        // SCROLLING DOWN — only jail if downJailDone is false
        if (!downJailDone && rect.top <= -65) {
          e.preventDefault();
          lockScrollY = window.scrollY;
          originalLockScrollY = window.scrollY;
          isJailed = true;
          window.scrollTo({ top: lockScrollY, behavior: 'instant' } as any);
          content.scrollTop += e.deltaY;
        }
        // else: natural page scroll down (including when downJailDone = true)

      } else {
        // SCROLLING UP — re-lock at exact original lock position (only if content was scrolled)
        if (
          downJailDone &&
          originalLockScrollY !== null &&
          content.scrollTop > 0 &&
          window.scrollY <= originalLockScrollY + 8 &&
          window.scrollY >= originalLockScrollY - 50
        ) {
          e.preventDefault();
          lockScrollY = originalLockScrollY;
          isJailed = true;
          window.scrollTo({ top: lockScrollY, behavior: 'instant' } as any);
          content.scrollTop += e.deltaY;
        }
        // else: natural page scroll up
      }
    };

    window.addEventListener('scroll', handleWindowScroll, { passive: true });
    window.addEventListener('wheel', handleWheel, { passive: false });

    return () => {
      window.removeEventListener('scroll', handleWindowScroll);
      window.removeEventListener('wheel', handleWheel);
    };
  }, []);
  // ───────────────────────────────────────────────────────────────────────────

  // Handle category selection with scroll behavior within the container, falling back to window scrolling if needed
  const handleCategorySelect = (categoryName) => {
    setSelectedCategory(categoryName);

    // Find the category in the loaded categories
    const category = categories.find(
      (cat) => cat.categoryName === categoryName
    );

    if (!category) return; // Exit if the category isn't found

    setSelectedCategoryId(category.categoryId);

    // Check if we have any categorized products loaded before attempting to scroll
    if (categorizedProducts.length === 0) return;

    // Make sure the category ref exists
    const ref = categoryRefs.current[category.categoryId];
    if (!ref) return;

    // Calculate global target scroll position with 80px offset
    const targetScroll = ref.getBoundingClientRect().top + window.scrollY - 80;

    // If the content container is scrollable, compute relative scroll;
    // otherwise fallback to window scrolling.
    if (
      contentContainerRef.current &&
      contentContainerRef.current.scrollHeight >
      contentContainerRef.current.clientHeight
    ) {
      const containerRect = contentContainerRef.current.getBoundingClientRect();
      const scrollOffset =
        contentContainerRef.current.scrollTop +
        (ref.getBoundingClientRect().top - containerRect.top) -
        80;
      contentContainerRef.current.scrollTo({
        top: scrollOffset,
        behavior: "smooth",
      });
    } else {
      window.scrollTo({ top: targetScroll, behavior: "smooth" });
    }
  };

  // Handle branch selection from modal
  const handleBranchSelect = (branch: IBranch) => {
    setSelectedBranch(branch);
  };

  // Inside the Menu component, add this function before the return statement
  const getFeaturedItems = (categories) => {
    const featuredItems = [];
    categories.forEach((category) => {
      const featured = category.items.filter((item) => item.isFeatured);
      featuredItems.push(...featured);
    });
    return featuredItems;
  };

  const renderCategoryTitle = (name: string) => {
    const words = name.split(" ");
    const firstWord = words[0];
    const rest = words.slice(1).join(" ");

    return (
      <span className="font-montserrat text-lg md:text-xl font-bold">
        <span className="text-primary italic">{firstWord}</span>
        {rest && <span className="text-black"> {rest}</span>}
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-[#F7F7F7]">
      <main className="pb-14 w-full">
        {/* Full Width Top Section */}
        <div className="w-full">
          {branchLoading ? (
            <div className="max-w-screen-2xl mx-auto md:px-8">
              <SkeletonOrderDetails />
            </div>
          ) : (
            selectedBranch && (
              <div className="w-full">
                <OrderDetails selectedBranch={selectedBranch} />
              </div>
            )
          )}

          {/* Offers and Navigation - Full Width Card */}
          <div className="w-full bg-white border-b border-gray-200 shadow-sm mb-8">
            <div className="w-full max-w-full mx-auto px-[5%] py-6">
              <div className="mb-8">
                <CouponsMenuSlider
                  branchId={branchId!}
                  coupons={coupons}
                  isLoading={couponsLoading}
                  error={couponsError}
                  isAuthenticated={isAuthenticated}
                  onSignInRequired={() => setIsSignInOpen(true)}
                />
              </div>

              <div className="flex items-center gap-10">
                <button
                  onClick={() => setActiveTab('menu')}
                  className={`pb-4 text-base font-bold transition-all ${activeTab === 'menu'
                    ? "text-primary border-b-2 border-primary"
                    : "text-gray-500 hover:text-gray-900"
                    }`}
                >
                  Menu
                </button>
                <button
                  onClick={() => setActiveTab('about')}
                  className={`pb-4 text-base font-bold transition-all ${activeTab === 'about'
                    ? "text-primary border-b-2 border-primary"
                    : "text-gray-500 hover:text-gray-900"
                    }`}
                >
                  About
                </button>
              </div>
            </div>
          </div>
        </div>

        {activeTab === 'menu' ? (
          <>
            {/* Constrained Menu Section */}
            <div ref={exploreTitleRef} className="max-w-full mx-auto px-[5%]">
              <h1 className="text-3xl font-bold font-montserrat tracking-tight">
                <span className="text-primary italic">Explore</span> <span className="text-black">Menu</span>
              </h1>
              <p className="text-[10px] md:text-[10px] text-black font-inter">
                Savor the most loved dishes from our Kitchen , Crafted with passion , love and served fresh
              </p>
              <hr className="border-gray-400 mt-5 mb-2" />
            </div>
            <div ref={menuRowRef} className="flex flex-col md:flex-row w-full px-[5%] gap-0 py-[10px]">
              {/* Mobile: Sticky search + category tabs that stick to top when scrolled */}
              {/* Desktop: Traditional sidebar */}

              {/* Mobile sticky header - sticks to top when scrolled past */}
              <div className="md:hidden sticky top-0 z-20 bg-white border-b border-gray-100 shadow-sm">
                <div className="flex items-center gap-3 px-3 py-2.5">
                  {/* Search Icon / Expandable Search */}
                  {showMobileSearch ? (
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        ref={mobileSearchInputRef}
                        type="text"
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        placeholder="Search Menu"
                        className="w-full border border-gray-200 rounded-full py-2 pl-9 pr-8 text-xs focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                        onBlur={() => {
                          if (!searchText) setShowMobileSearch(false);
                        }}
                      />
                      <button
                        onClick={() => {
                          setSearchText("");
                          setShowMobileSearch(false);
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => setShowMobileSearch(true)}
                      className="shrink-0 p-2.5 rounded-full border border-gray-200 hover:bg-gray-50 hover:border-gray-300 transition-all active:scale-95"
                      aria-label="Search menu"
                    >
                      <Search className="w-4 h-4 text-gray-600" />
                    </button>
                  )}

                  {/* Horizontal Category Tabs */}
                  {!showMobileSearch && (
                    <div
                      ref={mobileCategoryContainerRef}
                      className="flex-1 overflow-x-auto hide-scrollbar"
                    >
                      <div className="flex gap-2">
                        {categories.map((category) => {
                          if (
                            category.categoryId === "featured-items" ||
                            category.categoryId === "discount" ||
                            (category.items && category.items.length > 0)
                          ) {
                            return (
                              <button
                                key={category._id}
                                ref={(el) => { mobileCategoryRefs.current[category.categoryName] = el; }}
                                onClick={() => handleCategorySelect(category.categoryName)}
                                className={`whitespace-nowrap px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wide transition-all active:scale-95 ${selectedCategory === category.categoryName
                                  ? "bg-primary text-white shadow-sm"
                                  : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                                  }`}
                              >
                                {category.categoryName}
                              </button>
                            );
                          }
                          return null;
                        })}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Desktop sidebar — StickyStepsSection pattern exactly */}
              {/* Outer column grows with the page, inner div sticks as window scrolls */}
              <div className="hidden md:block shrink-0 w-[220px] lg:w-[260px]">
                <div className="sticky top-[80px] max-h-[calc(100vh-80px)] overflow-y-auto border-r-2 border-zinc-200 pr-2">
                  <div>
                    <MenuSidebar
                      categories={categories}
                      selectedCategory={selectedCategory}
                      onCategorySelect={handleCategorySelect}
                      isLoading={categoriesLoading}
                    />
                  </div>
                </div>
              </div>

              {/* Right column — fixed height, scrollable via scroll jail */}
              <div
                ref={contentContainerRef}
                className="flex flex-col flex-1 min-w-0 p-4 px-6 lg:px-10 gap-6 overflow-hidden max-h-[calc(100vh-80px)] pt-0"
              >
                {productsLoading || menuLoading ? (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {[...Array(6)].map((_, index) => (
                      <SkeletonMenuItem key={index} />
                    ))}
                  </div>
                ) : menuError ? (
                  <div className="text-center py-8 text-red-500">
                    Error loading menu. Please try again.
                  </div>
                ) : filteredCategories && filteredCategories.length > 0 ? (
                  <>
                    <div className="flex justify-between items-center sticky top-0 pb-3 pt-2 z-30 gap-2 bg-[#F7F7F7]">
                      <div className="relative flex-1 max-w-md">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-gray-400" />
                        <input
                          type="text"
                          value={searchText}
                          onChange={(e) => setSearchText(e.target.value)}
                          placeholder="Search your Favourite Foods"
                          className="w-full border border-gray-200 rounded-lg py-2 pl-9 pr-8 text-[11px] focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all font-inter"
                        />
                        {searchText && (
                          <button
                            onClick={() => setSearchText("")}
                            className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center gap-3">
                        <DietaryFilter
                          selectedOptions={selectedDietaryOptions}
                          setSelectedOptions={setSelectedDietaryOptions}
                          hideTags={true}
                        />

                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold font-inter text-[#101828]">Non Veg</span>
                          <Switch
                            checked={showNonVegOnly}
                            onCheckedChange={setShowNonVegOnly}
                            className="data-[state=checked]:bg-[#FFE5E5] data-[state=unchecked]:bg-[#FFE5E5]"
                            thumbClassName="data-[state=checked]:bg-[#A81010] data-[state=unchecked]:bg-[#A81010]"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Existing Categories */}
                    <Accordion
                      type="multiple"
                      defaultValue={filteredCategories.map((c) => c.categoryId)}
                      className="w-full space-y-4"
                      key={filteredCategories.map((c) => c.categoryId).join(",")}
                    >
                      {filteredCategories.map((category) => (
                        <AccordionItem
                          key={category.categoryId}
                          value={category.categoryId}
                          className="border-none"
                          ref={createCategoryRef(category.categoryId)}
                          id={`category-${category.categoryId}`}
                        >
                          <AccordionTrigger className="hover:no-underline bg-white rounded-lg px-6 py-5 shadow-sm mb-2 transition-all duration-200">
                            <div className="flex flex-col text-left w-full pr-4">
                              {renderCategoryTitle(category.categoryName)}
                              <div className="text-[10px] font-medium text-gray-500 font-inter mt-1 line-clamp-2">
                                {category.description}
                              </div>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent className="pt-4">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              {category.items && category.items.length > 0 ? (
                                category.items.map((item) => (
                                  <MenuItemCard
                                    key={`${category.categoryId}-${item.productId}`}
                                    item={item}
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
                                <div className="col-span-full flex flex-col items-center justify-center gap-2 text-center font-montserrat py-24 text-zinc-400">
                                  <NoData text="No items in this category" />
                                </div>
                              )}
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  </>
                ) : (
                  <div className="col-span-2 flex flex-col items-center justify-center gap-2 text-center font-montserrat py-24 text-zinc-400">
                    <NoData text="No menu items available" />
                  </div>
                )}
              </div>
            </div>
          </>
        ) : (
          <div className="max-w-full mx-auto px-[5%]">
            {selectedBranch && <AboutUs branch={selectedBranch} />}
          </div>
        )}
      </main>

      {/* Floating Cart Bar - Mobile Only */}
      {cartQuantity > 0 && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 p-4 pb-6 bg-gradient-to-t from-white via-white to-transparent">
          <button
            onClick={() => setIsCartOpen(true)}
            className="w-full bg-primary hover:bg-primary-hover text-white font-semibold py-3.5 px-6 rounded-full shadow-lg transition-all active:scale-[0.98] flex items-center justify-center gap-2"
          >
            <ShoppingBag className="w-5 h-5" />
            <span>View cart · {cartQuantity} {cartQuantity === 1 ? 'Item' : 'Items'}</span>
          </button>
        </div>
      )}

      <OrderNowModal
        open={isOrderModalOpen}
        onOpenChange={handleModalOpenChange}
        onSelectBranch={handleBranchSelect}
      />

      <SignInModal
        open={isSignInOpen}
        onOpenChange={setIsSignInOpen}
      />

      <CartModal
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
      />
    </div>
  );
};

export default Menu;
