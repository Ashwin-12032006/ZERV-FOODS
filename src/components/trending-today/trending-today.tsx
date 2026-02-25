import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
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

    // 1. Fetch all branches to get a default branchId
    const { data: trendingData, isLoading } = useQuery({
        queryKey: ["trending-products"],
        queryFn: OrderService.getTrendingProducts,
    });

    // 2. Fetch all branches to get a default branchId for navigation
    const { data: branchesData } = useQuery({
        queryKey: ["all-branches-trending"],
        queryFn: MenuService.getAllBranches,
    });

    const firstBranchId = branchesData?.data?.items?.[0]?.branchId;

    // Support multiple response formats just in case
    const trendingItems = Array.isArray(trendingData?.data?.items)
        ? trendingData.data.items
        : Array.isArray(trendingData?.data)
            ? trendingData.data
            : Array.isArray(trendingData?.items)
                ? trendingData.items
                : [];

    const MotionDiv = motion.div as any;

    if (!isLoading && !trendingItems.length) return null;

    return (
        <section className="w-full py-8 md:py-10 px-[5%] w-full mx-auto bg-white">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-end mb-6 gap-4 px-2 md:px-0">
                <div className="flex flex-col gap-1.5">
                    <h2 className="text-[26px] md:text-[36px] leading-[1.2] font-bold italic" style={{ fontFamily: 'var(--font-lexend), sans-serif', color: config.theme.primary || '#14A842' }}>
                        Trending <span className="text-black not-italic font-bold" style={{ fontFamily: 'var(--font-lexend), sans-serif' }}>Today</span>
                    </h2>
                    <p className="text-[13px] text-black/90 font-normal max-w-2xl" style={{ fontFamily: 'Inter, sans-serif' }}>
                        Savor the most loved dishes from our Kitchen , Crafted with passion , love and served fresh
                    </p>
                </div>

                <Link href={`/menu?branchId=${firstBranchId}`} className="flex items-center gap-2 group cursor-pointer">
                    <span className="text-[15px] md:text-[16px] font-medium leading-none" style={{ fontFamily: 'Inter, sans-serif', color: config.theme.primary || '#14A842' }}>See all</span>
                    <div
                        className="w-1.5 h-1.5 relative border-[1.5px] rotate-45 group-hover:translate-x-1 transition-transform border-b-0 border-l-0"
                        style={{ borderColor: config.theme.primary || '#14A842' }}
                    />
                </Link>
            </div>

            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-2 md:px-0">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="h-[380px] bg-zinc-100 rounded-[22px] animate-pulse" />
                    ))}
                </div>
            ) : trendingItems.length === 0 ? (
                <div className="text-zinc-500 font-medium text-lg px-2 md:px-0">No trending items found.</div>
            ) : (
                <MotionDiv
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6 }}
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 px-2 md:px-0"
                >
                    {trendingItems.map((item: any) => (
                        <TrendingCard
                            key={item._id}
                            item={item}
                            branchId={item.locations?.[0]?.branchId || firstBranchId}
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
