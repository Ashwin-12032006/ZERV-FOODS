import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { MenuService } from "@/services/menu.service";
import Link from "next/link";
import { motion } from "framer-motion";
import ItemDetailsModal from "../modals/item-details-view-modal";
import { useWebsiteConfig } from "@/context/webconfig-context";
import TrendingCard from "./trending-card";
import { OrderService } from "@/services/order.service";

const TrendingToday = () => {
    const { config } = useWebsiteConfig();
    const [selectedProduct, setSelectedProduct] = useState<{ item: any; branchId: string } | null>(null);

    const selectedBranchId = useSelector((state: any) => state?.order?.selectedBranchData?.branchId);
    const cartBranchId = useSelector((state: any) => state?.order?.cart?.branchId);

    // 1. Fetch trending products
    const { data: trendingData, isLoading, error } = useQuery({
        queryKey: ["trending-products"],
        queryFn: OrderService.getTrendingProducts,
        retry: 1,
    });

    // 2. Fetch all branches as a fallback for navigation/extraction
    const { data: branchesData, isLoading: branchesLoading } = useQuery({
        queryKey: ["all-branches-trending"],
        queryFn: MenuService.getAllBranches,
    });

    const branches = Array.isArray(branchesData?.data?.items)
        ? branchesData.data.items
        : Array.isArray(branchesData?.data)
            ? branchesData.data
            : Array.isArray(branchesData?.items)
                ? branchesData.items
                : [];

    const firstBranchId = branches[0]?.branchId;

    // 3. Determine effective branch ID (Cart > Selected > First Branch Found)
    const effectiveBranchId = cartBranchId || selectedBranchId || firstBranchId;

    const trendingItems = Array.isArray(trendingData?.data?.items)
        ? trendingData.data.items
        : Array.isArray(trendingData?.data)
            ? trendingData.data
            : Array.isArray(trendingData?.items)
                ? trendingData.items
                : [];

    // 4. Fetch fallback (global) products if trending is empty (Matching FeaturedProducts logic)
    const { data: fallbackData, isLoading: isLoadingFallback } = useQuery({
        queryKey: ["all-products-global"],
        queryFn: () => MenuService.getProductsByBranchAvailability(),
        enabled: !isLoading && trendingItems.length === 0,
    });

    const allFallbackItems = Array.isArray((fallbackData as any)?.data?.items)
        ? (fallbackData as any).data.items
        : Array.isArray((fallbackData as any)?.data)
            ? (fallbackData as any).data
            : Array.isArray((fallbackData as any)?.items)
                ? (fallbackData as any).items
                : [];
    const featuredItems = allFallbackItems.filter((item: any) => item.isFeatured);

    // Use featured items if available, otherwise just use any products from the branch
    const fallbackItems = (featuredItems.length > 0 ? featuredItems : allFallbackItems).slice(0, 6);

    const displayItems = trendingItems.length > 0 ? trendingItems : fallbackItems;

    const MotionDiv = motion.div as any;

    // Show loading if any of the data is still being fetched
    const showLoading = isLoading || branchesLoading || (trendingItems.length === 0 && isLoadingFallback);

    return (
        <section className="w-full py-6 md:py-10 px-3 md:px-[5%] mx-auto bg-white">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-4">
                <div className="flex flex-col gap-1.5">
                    <h2 className="text-[26px] md:text-[36px] leading-[1.2] font-bold italic" style={{ fontFamily: 'var(--font-lexend), sans-serif', color: config.theme.primary || '#14A842' }}>
                        Trending <span className="text-black not-italic font-bold" style={{ fontFamily: 'var(--font-lexend), sans-serif' }}>Today</span>
                    </h2>
                    <p className="text-[13px] text-black/90 font-normal max-w-2xl" style={{ fontFamily: 'Inter, sans-serif' }}>
                        Savor the most loved dishes from our Kitchen , Crafted with passion , love and served fresh
                    </p>
                </div>

                <Link href={`/menu?branchId=${effectiveBranchId}`} className="flex items-center gap-2 group cursor-pointer">
                    <span className="text-[15px] md:text-[16px] font-medium leading-none" style={{ fontFamily: 'Inter, sans-serif', color: config.theme.primary || '#14A842' }}>See all</span>
                    <div
                        className="w-1.5 h-1.5 relative border-[1.5px] rotate-45 group-hover:translate-x-1 transition-transform border-b-0 border-l-0"
                        style={{ borderColor: config.theme.primary || '#14A842' }}
                    />
                </Link>
            </div>

            {showLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-[380px] bg-zinc-100 rounded-[22px] animate-pulse" />
                    ))}
                </div>
            ) : error ? (
                <div className="text-zinc-500 font-medium text-lg px-2 md:px-0">Unable to load trending items at the moment. Please try again later.</div>
            ) : displayItems.length === 0 ? (
                <div className="text-zinc-500 font-medium text-lg px-2 md:px-0">No items available at the moment.</div>
            ) : (
                <MotionDiv
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
                >
                    {displayItems.map((item: any) => (
                        <TrendingCard
                            key={item._id || item.productId}
                            item={item}
                            branchId={item.locations?.[0]?.branchId || effectiveBranchId}
                        />
                    ))}
                </MotionDiv>
            )}

            {selectedProduct && (
                <ItemDetailsModal
                    open={!!selectedProduct}
                    onOpenChange={(val) => !val && setSelectedProduct(null)}
                    productId={selectedProduct.item.productId}
                    branchId={selectedProduct.branchId}
                />
            )}
        </section>
    );
};

export default TrendingToday;
