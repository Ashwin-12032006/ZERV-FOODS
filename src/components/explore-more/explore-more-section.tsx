"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSelector, useDispatch } from "react-redux";
import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { useWebsiteConfig } from "@/context/webconfig-context";

import { MenuService } from "@/services/menu.service";
import { CouponService, ICoupon } from "@/services/coupon.service";
import MenuItemCard from "@/components/menu-item-card/menu-item-card";
import NoData from "@/components/empty-states/no-data";
import { openItemDetailsModal } from "@/store/slices/modal.slice";
import DietaryFilter from "@/components/dietary-filter/dietary-filter";
import { cn } from "@/lib/utils";
import { AnimatePresence, motion } from "framer-motion";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

const ExploreMoreSection = () => {
    const dispatch = useDispatch();
    const userId = useSelector((state: any) => state.system.user?.user?.userId);
    const selectedBranchId = useSelector((state: any) => state.order.selectedBranchData?.branchId);
    const { config } = useWebsiteConfig();

    const [branchId, setBranchId] = useState<string | null>(null);
    const [categories, setCategories] = useState<any[]>([]);
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedCategoryId, setSelectedCategoryId] = useState("");
    const [categorizedProducts, setCategorizedProducts] = useState<any[]>([]);

    const [selectedDietaryOptions, setSelectedDietaryOptions] = useState<any[]>([]);
    const [showNonVegOnly, setShowNonVegOnly] = useState(false);
    const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
    const [sortBy, setSortBy] = useState("recommended");

    // 1. Fetch all branches to get a default branchId
    const { data: branchesData } = useQuery({
        queryKey: ["all-branches-explore"],
        queryFn: MenuService.getAllBranches,
    });

    useEffect(() => {
        if (selectedBranchId) {
            setBranchId(selectedBranchId);
        } else if (branchesData?.data?.items?.[0]?.branchId) {
            setBranchId(branchesData.data.items[0].branchId);
        }
    }, [branchesData, selectedBranchId]);

    // 2. Fetch products
    const { data: productsData, isLoading: productsLoading } = useQuery({
        queryKey: ["products-explore", branchId],
        queryFn: () => branchId ? MenuService.getProductsByBranchAvailability(branchId) : null,
        enabled: !!branchId,
    });

    // 3. Fetch categories for this branch
    const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
        queryKey: ["all-categories-explore", branchId],
        queryFn: () => branchId ? MenuService.getCategoriesByBranchId(branchId) : null,
        enabled: !!branchId,
    });

    // 4. Fetch coupons
    const { data: couponsData } = useQuery({
        queryKey: ["coupons-explore", branchId, userId],
        queryFn: () => branchId && userId ? CouponService.getAllCoupons(branchId, userId) : Promise.resolve({ data: { items: [] } }),
        enabled: !!branchId && !!userId,
    });

    const coupons: ICoupon[] = couponsData?.data?.items || [];

    useEffect(() => {
        if (productsData?.data?.items && branchId) {
            const allItems = productsData.data.items
                .map((item: any) => ({
                    ...item,
                    name: item.productName,
                    dietaryOptions: Array.isArray(item.dietaryOptions)
                        ? item.dietaryOptions.map((d: any) => typeof d === "string" ? d : d?.dietaryOptionName).filter(Boolean)
                        : [],
                    bogoOffer: CouponService.getProductBOGOOffer(item.productId, coupons),
                }));

            // Sort by newest for New Arrivals
            const byNewest = [...allItems].sort((a, b) =>
                new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
            );

            // 1. Start with Fixed Categories (Figma Design)
            const baseCategories = [
                {
                    categoryName: "All Foods",
                    description: "Browse our complete menu — something for everyone.",
                    categoryId: "all-foods",
                    items: allItems,
                },
                {
                    categoryName: "Most Ordered",
                    description: "Our most loved and top-rated dishes.",
                    categoryId: "featured-items",
                    items: allItems.filter((item: any) => item.isFeatured),
                },
                {
                    categoryName: "New Arrivals",
                    description: "Freshly added to our kitchen — try something new!",
                    categoryId: "new-arrivals",
                    items: byNewest.slice(0, 12),
                },
                {
                    categoryName: "Frequently Ordered",
                    description: "Customer favourites ordered again and again.",
                    categoryId: "frequently-ordered",
                    items: allItems.slice(0, 12),
                },
            ];

            // 2. Add real categories from admin
            const sortedSourceCategories = [...(categoriesData?.data?.items || [])]
                .filter((cat: any) => !cat.isDeleted && cat.isAvailable)
                .sort((a: any, b: any) => {
                    const findSeq = (c: any) => {
                        const loc = (c?.locations || []).find((l: any) => l?.branchId === branchId);
                        const locSeq = typeof loc?.sequence === "number" ? loc.sequence : undefined;
                        const catSeq = typeof c?.sequence === "number" ? c.sequence : undefined;
                        return (locSeq ?? catSeq ?? 999) as number;
                    };
                    return findSeq(a) - findSeq(b);
                });

            console.log("DEBUG: raw categoriesData from API", categoriesData?.data?.items?.length, categoriesData?.data?.items);
            console.log("DEBUG: sortedSourceCategories", sortedSourceCategories.length, sortedSourceCategories.map(c => c.categoryName));

            const realCategories = sortedSourceCategories.map((cat: any) => {
                const categoryItemsSet = new Set<any>();
                const catId = cat.categoryId || cat._id || cat.id;
                const catNameNorm = (cat.categoryName || "").toLowerCase().trim();

                allItems.forEach((item: any) => {
                    const itemCats = Array.isArray(item.categories) ? item.categories : [];

                    // 1. Primary matching (homepage sync)
                    const matchesById = itemCats.some((c: any) => {
                        if (!c) return false;
                        const cid = typeof c === "string" ? c : (c.categoryId || c._id || c.id || c.name);
                        return cid === catId || cid === cat.categoryId || cid === cat._id;
                    });

                    // 2. Secondary matching (explicit refs)
                    const matchesByRef = !matchesById && Array.isArray(cat.items) && cat.items.some((ref: any) => {
                        const refId = typeof ref === "string" ? ref : ref?.itemId;
                        return refId === item.productId || refId === item._id;
                    });

                    // 3. Name-based fallback
                    const matchesByName = !matchesById && !matchesByRef && catNameNorm !== "" && itemCats.some((c: any) => {
                        const name = typeof c === "string" ? c.toLowerCase() : (c?.categoryName || c?.name || "").toLowerCase();
                        return name.trim() === catNameNorm;
                    });

                    if (matchesById || matchesByRef || matchesByName) {
                        categoryItemsSet.add(item);
                    }
                });

                return {
                    categoryName: cat.categoryName,
                    description: cat.description || "",
                    categoryId: catId,
                    items: Array.from(categoryItemsSet),
                };
            });

            console.log("DEBUG: realCategories after matching", realCategories.map(rc => ({ name: rc.categoryName, itemCount: rc.items.length })));

            // DIAGNOSTIC: Show all categories even if empty to see if they are coming from the API
            const finalCategories = [...baseCategories, ...realCategories];
            const displayedCategories = finalCategories.slice(0, 4);

            setCategorizedProducts(displayedCategories);

            // Show only 4 categories as tabs
            setCategories(displayedCategories.map((cat: any, idx: number) => ({
                ...cat,
                _id: cat.categoryId,
                sequence: idx
            })));

            // Only set initial category if none selected or if the current choice is no longer available
            if (displayedCategories.length > 0 && (!selectedCategoryId || !displayedCategories.some((c: any) => c.categoryId === selectedCategoryId))) {
                setSelectedCategory(displayedCategories[0].categoryName);
                setSelectedCategoryId(displayedCategories[0].categoryId);
            }
        }
    }, [productsData, branchId, couponsData, categoriesData]);


    const activeCategory = useMemo(() => {
        const category = categorizedProducts.find(cat => cat.categoryName === selectedCategory);
        if (!category) return null;

        let items = category.items;

        // Apply Dietary Options Filter
        if (selectedDietaryOptions.length > 0) {
            items = items.filter((item: any) => {
                const itemDietaryOptions: string[] = (item.dietaryOptions || []).map((d: string) => d.toLowerCase());
                const itemName = (item.name || item.productName || "").toLowerCase();

                return selectedDietaryOptions.some((opt) => {
                    const optName = opt.dietaryOptionName.toLowerCase();

                    // 1. Check if product has dietaryOptions populated — prefer this
                    if (itemDietaryOptions.length > 0) {
                        return itemDietaryOptions.includes(optName);
                    }

                    // 2. Fallback: name-based matching when backend doesn't send dietary data
                    const isVeg = optName.includes("veg") && !optName.includes("non");
                    const isNonVeg = optName.includes("non") || optName.includes("meat") || optName.includes("chicken");
                    const isVegan = optName.includes("vegan");
                    const isJain = optName.includes("jain");
                    const isGlutenFree = optName.includes("gluten");

                    if (isVeg || isVegan || isJain) {
                        const vegKeywords = ["veg", "paneer", "gobi", "dal", "chole", "aloo", "rajma", "mushroom", "idli", "dosa", "upma", "pongal", "roti", "naan", "paratha", "poori", "puri", "sambar", "rasam", "palak", "kofta", "baingan", "bhindi", "mutter", "pulao", "pulav", "halwa", "kheer", "payasam", "lassi", "buttermilk", "juice", "tea", "coffee"];
                        return vegKeywords.some((k) => itemName.includes(k));
                    }
                    if (isNonVeg) {
                        const nonVegKeywords = ["chicken", "mutton", "fish", "prawn", "egg", "beef", "pork", "keema", "lamb", "crab", "lobster", "shrimp", "meat"];
                        return nonVegKeywords.some((k) => itemName.includes(k));
                    }
                    if (isGlutenFree) {
                        // rice-based items are generally gluten-free
                        return itemName.includes("rice") || itemName.includes("idli") || itemName.includes("dosa");
                    }

                    // 3. Default: partial name match
                    return itemName.includes(optName);
                });
            });
        }

        if (showNonVegOnly) {
            items = items.filter((item: any) => {
                const name = (item.name || item.productName || "").toLowerCase();
                const dietary = (item.dietaryOptions || []).map((d: string) => d.toLowerCase().trim());

                // 1. Non-veg keywords take absolute precedence (prevents hiding "Chicken Masala")
                const nonVegKeywords = ["chicken", "mutton", "fish", "prawn", "egg", "beef", "pork", "keema"];
                if (nonVegKeywords.some(keyword => name.includes(keyword))) return true;

                // 2. Hide if explicitly marked as vegetarian/vegan
                const hasVegTag = dietary.some((opt: string) =>
                    opt === "vegetarian" ||
                    opt === "veg" ||
                    opt === "vegan"
                );
                if (hasVegTag) return false;

                // 3. Fallback: Aggressive exclusion of common vegetarian dish names
                const vegKeywords = [
                    "veg", "paneer", "gobi", "mushroom", "mashroom", "curd", "steam rice", "jeera rice", "curd rice",
                    "idly", "idli", "dosa", "dosai", "vada", "pongal", "poha", "upma", "utthapam", "aapam",
                    "channa", "chana", "dal", "tadka", "bhaji", "kofta", "aloo", "alo", "baingan", "bhindi",
                    "mutter", "palak", "sambar", "chutney", "juice", "shake", "tea", "coffee", "dessert", "papad",
                    "pulav", "pulao", "kaju", "jeera", "rajma", "chole", "puri", "poori", "roti", "paratha",
                    "naan", "chapati", "halwa", "kheer", "payasam", "raita", "lassi", "buttermilk", "lemon rice",
                    "tamarind rice", "coconut rice", "fried rice veg", "masala peanut", "peanut", "corn",
                    "manchurian", "spring roll", "bread", "toast", "sandwich", "pasta", "pizza veg", "soup veg"
                ];

                if (vegKeywords.some(keyword => name.includes(keyword))) return false;

                // 4. Default to show if no veg indicators found
                return true;
            });
        }

        // Apply Sorting
        if (sortBy === "price-low-high") {
            items = [...items].sort((a, b) => (Number(a.price) || 0) - (Number(b.price) || 0));
        } else if (sortBy === "price-high-low") {
            items = [...items].sort((a, b) => (Number(b.price) || 0) - (Number(a.price) || 0));
        }

        return { ...category, items };
    }, [categorizedProducts, selectedCategory, showNonVegOnly, selectedDietaryOptions, sortBy]);

    if (!branchId) return (
        <section className="w-full bg-white px-3 md:px-[4%] py-4 md:py-6 overflow-hidden">
            <div className="flex flex-row justify-between items-center w-full mb-1">
                <div className="flex flex-col items-start gap-1">
                    <h2 className="italic font-bold text-2xl md:text-3xl leading-[1.2] font-lexend" style={{ color: config.theme?.primary || '#14A842' }}>
                        Explore <span className="not-italic text-[#000000]">More</span>
                    </h2>
                    <p className="text-[#000000] font-normal text-[10px] md:text-xs font-inter">
                        Savor the most loved dishes from our Kitchen , Crafted with passion , love and served fresh
                    </p>
                </div>
            </div>
            <div className="w-full h-[1px] bg-[#DADADA] my-4 md:my-5" />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                {[...Array(6)].map((_, i) => (
                    <div key={i} className="h-[300px] bg-zinc-100 animate-pulse rounded-2xl" />
                ))}
            </div>
        </section>
    );

    return (
        <section className="w-full bg-white px-3 md:px-[5%] py-6 md:py-10 overflow-hidden">
            {/* Header Area */}
            <div className="flex flex-row justify-between items-start mb-5 gap-2">
                <div className="flex flex-col items-start gap-1">
                    <h2 className="italic font-bold text-[22px] md:text-[36px] leading-tight font-lexend" style={{ color: config.theme?.primary || '#14A842' }}>
                        Explore <span className="not-italic text-black">More</span>
                    </h2>

                    <p className="text-black/70 font-normal text-[11px] md:text-[13px] font-inter max-w-2xl hidden sm:block">
                        Savor the most loved dishes from our Kitchen, Crafted with passion, love and served fresh
                    </p>
                </div>

                <Link href={`/menu?branchId=${branchId}`} className="flex items-center gap-1.5 group mt-1 shrink-0">
                    <span className="font-semibold text-[13px] md:text-[16px] font-inter" style={{ color: config.theme?.primary || '#14A842' }}>See all</span>
                    <ChevronRight className="w-4 h-4 md:w-5 md:h-5 transition-transform group-hover:translate-x-1" style={{ color: config.theme?.primary || '#14A842' }} />
                </Link>
            </div>

            {/* Desktop Category Horizontal Tabs & Controls */}
            <div className="hidden md:flex flex-row items-center justify-between gap-4 mb-8 px-2 md:px-0">
                <div className="flex flex-row gap-4 overflow-x-auto no-scrollbar scrollbar-none py-2">
                    {categories.map((category) => (
                        <button
                            key={category.categoryId}
                            onClick={() => {
                                setSelectedCategory(category.categoryName);
                                setSelectedCategoryId(category.categoryId);
                            }}
                            className={`whitespace-nowrap px-6 py-2 rounded-lg text-base font-medium transition-all duration-200 border ${selectedCategory === category.categoryName
                                ? "text-white shadow-sm"
                                : "bg-white text-[#464646] border-[#E3E3E3] hover:bg-zinc-50"
                                }`}
                            style={{
                                fontFamily: 'Inter, sans-serif',
                                backgroundColor: selectedCategory === category.categoryName ? (config.theme?.primary || '#14A842') : 'white',
                                borderColor: selectedCategory === category.categoryName ? (config.theme?.primary || '#14A842') : '#E3E3E3'
                            }}
                        >
                            {category.categoryName === "Explore More" ? "All Foods" : category.categoryName}
                        </button>
                    ))}
                </div>

                <div className="flex flex-row items-center gap-5 shrink-0">
                    {/* Filters & Sort Dropdown */}
                    <DietaryFilter
                        selectedOptions={selectedDietaryOptions}
                        setSelectedOptions={setSelectedDietaryOptions}
                        sortBy={sortBy}
                        setSortBy={setSortBy}
                        hideTags={true}
                    />

                    {/* Non Veg Switcher */}
                    <div className="flex flex-row items-center gap-3">
                        <span className="text-black font-semibold text-base font-inter">Non Veg</span>
                        <div
                            className="flex flex-row items-center p-0.5 rounded-full w-[60px] h-[32px] transition-colors relative cursor-pointer"
                            style={{ backgroundColor: showNonVegOnly ? '#A81010' : '#E5E5E5' }}
                            onClick={() => setShowNonVegOnly(!showNonVegOnly)}
                        >
                            <div
                                className={`absolute w-[26px] h-[26px] rounded-full shadow-sm transition-all duration-300 transform ${showNonVegOnly ? 'translate-x-[30px] bg-white' : 'translate-x-0 bg-white'}`}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Mobile Category Horizontal Scroll & Controls */}
            <div className="md:hidden flex flex-col gap-4 mb-4">
                <div className="flex flex-row gap-2 overflow-x-auto no-scrollbar scrollbar-none pb-1">
                    {categories.map((category) => (
                        <button
                            key={category.categoryId}
                            onClick={() => {
                                setSelectedCategory(category.categoryName);
                                setSelectedCategoryId(category.categoryId);
                            }}
                            className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border ${selectedCategory === category.categoryName
                                ? "text-white shadow-sm"
                                : "bg-white text-[#464646] border-[#E3E3E3]"
                                }`}
                            style={{
                                backgroundColor: selectedCategory === category.categoryName ? (config.theme?.primary || '#14A842') : 'white',
                                borderColor: selectedCategory === category.categoryName ? (config.theme?.primary || '#14A842') : '#E3E3E3'
                            }}
                        >
                            {category.categoryName === "Explore More" ? "All Foods" : category.categoryName}
                        </button>
                    ))}
                </div>

                <div className="flex flex-row items-center justify-between border-t border-gray-100 pt-3">
                    <DietaryFilter
                        selectedOptions={selectedDietaryOptions}
                        setSelectedOptions={setSelectedDietaryOptions}
                        sortBy={sortBy}
                        setSortBy={setSortBy}
                        hideTags={true}
                    />

                    <div className="flex flex-row items-center gap-2">
                        <span className="text-black font-semibold text-xs font-inter">Non Veg</span>
                        <div
                            className="flex flex-row items-center p-0.5 rounded-full w-[44px] h-[24px] transition-colors relative cursor-pointer"
                            style={{ backgroundColor: showNonVegOnly ? '#A81010' : '#E5E5E5' }}
                            onClick={() => setShowNonVegOnly(!showNonVegOnly)}
                        >
                            <div
                                className={`absolute w-[20px] h-[20px] rounded-full shadow-sm transition-all duration-300 transform ${showNonVegOnly ? 'translate-x-[20px] bg-white' : 'translate-x-0 bg-white'}`}
                            />
                        </div>
                    </div>
                </div>
            </div>

            <div className="w-full">
                {/* Product Area */}
                <div className="w-full">
                    {activeCategory ? (
                        <>
                            <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4">
                                {activeCategory.items.map((item: any, idx: number) => (
                                    <div
                                        key={`${activeCategory.categoryId}-${item.productId}`}
                                        className="relative group block p-2 md:p-4 h-full w-full"
                                    >
                                        <div className="relative z-10 h-full w-full transition-transform duration-300 group-hover:scale-[1.02]">
                                            <MenuItemCard
                                                item={item}
                                                branchId={branchId as string}
                                                onPressCard={() => dispatch(openItemDetailsModal({ productId: item.productId, branchId }))}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                            {productsLoading ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 w-full">
                                    {[...Array(8)].map((_, i) => (
                                        <div key={i} className="h-[300px] bg-zinc-100 animate-pulse rounded-2xl" />
                                    ))}
                                </div>
                            ) : (
                                <NoData text="No items found matching your filters" />
                            )}
                        </div>
                    )}
                </div>
            </div>
        </section >
    );
};

export default ExploreMoreSection;
