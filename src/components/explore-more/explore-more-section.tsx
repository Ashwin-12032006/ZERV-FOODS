"use client";

import { useEffect, useState, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSelector, useDispatch } from "react-redux";
import { ChevronRight, Filter, ChevronDown } from "lucide-react";
import Link from "next/link";

import { MenuService } from "@/services/menu.service";
import { CouponService, ICoupon } from "@/services/coupon.service";
import MenuItemCard from "@/components/menu-item-card/menu-item-card";
import NoData from "@/components/empty-states/no-data";
import { openItemDetailsModal } from "@/store/slices/modal.slice";

const ExploreMoreSection = () => {
    const dispatch = useDispatch();
    const userId = useSelector((state: any) => state.system.user?.user?.userId);
    const selectedBranchId = useSelector((state: any) => state.order.selectedBranchData?.branchId);

    const [branchId, setBranchId] = useState<string | null>(null);
    const [categories, setCategories] = useState<any[]>([]);
    const [selectedCategory, setSelectedCategory] = useState("");
    const [selectedCategoryId, setSelectedCategoryId] = useState("");
    const [categorizedProducts, setCategorizedProducts] = useState<any[]>([]);

    const [showNonVegOnly, setShowNonVegOnly] = useState(false);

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

            // 5 Fixed Categories (Figma Design)
            const fixedCategories = [
                {
                    categoryName: "All Foods",
                    description: "Browse our complete menu — something for everyone.",
                    categoryId: "all-foods",
                    items: allItems,
                },
                {
                    categoryName: "Best Sellers",
                    description: "Our most loved and top-rated dishes.",
                    categoryId: "best-sellers",
                    items: allItems.filter((item: any) => item.isFeatured),
                },
                {
                    categoryName: "New Arrivals",
                    description: "Freshly added to our kitchen — try something new!",
                    categoryId: "new-arrivals",
                    items: byNewest.slice(0, 12),
                },
                {
                    categoryName: "Trending Foods",
                    description: "What everyone's ordering right now.",
                    categoryId: "trending-foods",
                    items: byNewest.slice(12, 24),
                },
                {
                    categoryName: "Frequently Ordered",
                    description: "Customer favourites ordered again and again.",
                    categoryId: "frequently-ordered",
                    items: allItems.slice(0, 12),
                },
            ].filter(cat => cat.items.length > 0);

            setCategorizedProducts(fixedCategories);
            setCategories(fixedCategories.map((cat, idx) => ({ ...cat, _id: cat.categoryId, sequence: idx })));

            if (fixedCategories.length > 0) {
                setSelectedCategory(fixedCategories[0].categoryName);
                setSelectedCategoryId(fixedCategories[0].categoryId);
            }
        }
    }, [productsData, branchId, couponsData]);


    const activeCategory = useMemo(() => {
        const category = categorizedProducts.find(cat => cat.categoryName === selectedCategory);
        if (!category) return null;

        let items = category.items;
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
        return { ...category, items };
    }, [categorizedProducts, selectedCategory, showNonVegOnly]);

    if (!branchId) return (
        <section className="w-full bg-white px-[4%] py-4 md:py-6 overflow-hidden">
            <div className="flex flex-row justify-between items-center w-full mb-1">
                <div className="flex flex-col items-start gap-1">
                    <h2 className="text-[#14A842] italic font-bold text-2xl md:text-3xl leading-[1.2] font-lexend">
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
        <section className="w-full bg-white px-[4%] py-4 md:py-6 overflow-hidden">
            {/* Header Area */}
            <div className="flex flex-row md:flex-row justify-between items-start w-full mb-4 gap-2">
                {/* Left Side: Title & Description */}
                <div className="flex flex-col items-start gap-1 flex-1 min-w-0">
                    <h2 className="text-[#14A842] italic font-bold text-2xl md:text-[40px] leading-[1.1] font-lexend truncate w-full">
                        Explore <span className="not-italic text-[#000000]">More</span>
                    </h2>
                    <p className="text-[#000000] font-normal text-[10px] md:text-sm font-inter line-clamp-2 md:line-clamp-none">
                        Savor the most loved dishes from our Kitchen , Crafted with passion , love and served fresh
                    </p>
                </div>

                {/* Right Side: See all, Filters, Non Veg */}
                <div className="flex flex-col items-end gap-2 md:gap-4 mt-1 shrink-0">
                    <Link href={`/menu?branchId=${branchId}`} className="flex items-center gap-1 group">
                        <span className="text-[#14A842] font-semibold text-xs md:text-[18px] font-inter">See all</span>
                        <ChevronRight className="w-3 h-3 md:w-5 md:h-5 text-[#14A842] transition-transform group-hover:translate-x-1" />
                    </Link>

                    <div className="flex flex-row items-center gap-2 md:gap-5">
                        {/* Filters Dropdown */}
                        <button className="flex flex-row items-center gap-1 md:gap-2 border border-[#E3E3E3] rounded-lg px-2 py-1 md:px-4 md:py-2 hover:border-[#DADADA] transition-colors bg-[#F9F9F9]/50">
                            <Filter className="w-3 h-3 md:w-4 md:h-4 text-[#464646]" />
                            <span className="text-[#464646] font-medium text-[10px] md:text-base font-inter">Filters</span>
                            <ChevronDown className="w-2.5 h-2.5 md:w-4 md:h-4 text-[#464646] ml-0.5" />
                        </button>

                        {/* Non Veg Switcher */}
                        <div className="flex flex-row items-center gap-1.5 md:gap-3">
                            <span className="text-black font-semibold text-[10px] md:text-base font-inter">Non Veg</span>
                            <div
                                className="flex flex-row items-center p-0.5 rounded-full w-[36px] md:w-[60px] h-[20px] md:h-[32px] transition-colors relative cursor-pointer"
                                style={{ backgroundColor: showNonVegOnly ? '#A81010' : '#E5E5E5' }}
                                onClick={() => setShowNonVegOnly(!showNonVegOnly)}
                            >
                                <div
                                    className={`absolute w-[16px] md:w-[26px] h-[16px] md:h-[26px] rounded-full shadow-sm transition-all duration-300 transform ${showNonVegOnly ? 'translate-x-[16px] md:translate-x-[30px] bg-white' : 'translate-x-0 bg-white'}`}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Separator Line */}
            <div className="w-full h-[1px] bg-[#E3E3E3] mb-4 md:mb-8" />

            {/* Mobile Category Horizontal Scroll */}
            <div className="md:hidden overflow-x-auto pb-4 mb-2 -mx-2 px-2 no-scrollbar flex flex-row gap-2">
                {categories.map((category) => (
                    <button
                        key={category.categoryId}
                        onClick={() => {
                            setSelectedCategory(category.categoryName);
                            setSelectedCategoryId(category.categoryId);
                        }}
                        className={`whitespace-nowrap px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 border ${selectedCategory === category.categoryName
                            ? "bg-[#14A842] text-white border-[#14A842] shadow-sm"
                            : "bg-white text-[#464646] border-[#E3E3E3]"
                            }`}
                    >
                        {category.categoryName === "Explore More" ? "All Foods" : category.categoryName}
                    </button>
                ))}
            </div>

            <div className="flex flex-col md:flex-row gap-4 md:gap-6">
                {/* Sidebar - Frame 2087326669 */}
                <aside className="hidden md:block w-[240px] lg:w-[280px] sticky top-20 self-start border-r border-[#D2D2D2] pr-6 max-h-[calc(100vh-100px)] overflow-y-auto custom-scrollbar">
                    <div className="flex flex-col gap-1.5 lg:gap-2">
                        {categories.map((category) => (
                            <button
                                key={category.categoryId}
                                onClick={() => {
                                    setSelectedCategory(category.categoryName);
                                    setSelectedCategoryId(category.categoryId);
                                }}
                                className={`text-left text-sm md:text-base font-medium py-2 px-3 rounded-[6px] transition-all duration-200 w-full ${selectedCategory === category.categoryName
                                    ? "bg-[#14A842] text-white shadow-sm font-semibold"
                                    : "text-[#090E1A] hover:bg-zinc-50"
                                    }`}
                                style={{ fontFamily: selectedCategory === category.categoryName ? 'Inter, sans-serif' : 'Graphik Trial, sans-serif' }}
                            >
                                {category.categoryName === "Explore More" ? "All Foods" : category.categoryName}
                            </button>
                        ))}
                    </div>
                </aside>

                {/* Vertical Divider (handled by border-r on aside and gap) */}

                {/* Product Area - Frame 2087327482 */}
                <div className="flex-1">
                    {activeCategory ? (
                        <>
                            <div className="mb-3">
                                <h3 className="text-[#14A842] italic font-semibold text-xl md:text-2xl font-lexend mb-0.5">
                                    {selectedCategory === "Explore More" ? "Explore" : selectedCategory.split(' ')[0]}
                                    <span className="not-italic text-black ml-1">
                                        {selectedCategory === "Explore More" ? "More" : selectedCategory.split(' ').slice(1).join(' ')}
                                    </span>
                                </h3>
                                <p className="text-xs text-[#727272] font-normal font-inter">
                                    {activeCategory.description || "Savor the most loved dishes from our Kitchen"}
                                </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 md:gap-4 overflow-y-auto max-h-[750px] pr-1 custom-scrollbar">
                                {activeCategory.items.map((item: any) => (
                                    <MenuItemCard
                                        key={`${activeCategory.categoryId}-${item.productId}`}
                                        item={item}
                                        branchId={branchId as string}
                                        onPressCard={() => dispatch(openItemDetailsModal({ productId: item.productId, branchId }))}
                                    />
                                ))}
                            </div>
                        </>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-16 text-gray-400">
                            {productsLoading ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 w-full">
                                    {[...Array(6)].map((_, i) => (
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
        </section>
    );
};

export default ExploreMoreSection;
