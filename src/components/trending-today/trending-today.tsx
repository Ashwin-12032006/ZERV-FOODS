import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MenuService } from "@/services/menu.service";
import Link from "next/link";
import { motion } from "framer-motion";
import ItemDetailsModal from "../modals/item-details-view-modal";
import { useWebsiteConfig } from "@/context/webconfig-context";

const TrendingToday = () => {
    const { config } = useWebsiteConfig();
    const [selectedProduct, setSelectedProduct] = useState<{ item: any; branchId: string } | null>(null);

    // 1. Fetch all branches to get a default branchId
    const { data: branchesData, isLoading: branchesLoading } = useQuery({
        queryKey: ["all-branches-trending"],
        queryFn: MenuService.getAllBranches,
    });

    // 2. Fetch products globally to ensure we have items to show
    const { data: productsData, isLoading: productsLoading } = useQuery({
        queryKey: ["all-products-trending"],
        queryFn: () => MenuService.getProductsByBranchAvailability(),
    });

    const firstBranchId = branchesData?.data?.items?.[0]?.branchId;
    const isLoading = branchesLoading || productsLoading;

    // Filter for products to display.
    const trendingItems = productsData?.data?.items?.filter((item: any) => item.locations?.length > 0).slice(0, 3) || [];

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
                        <div
                            key={item._id}
                            className="bg-[#F5F5F5] rounded-[22px] p-3.5 flex flex-col gap-4 hover:shadow-lg transition-all cursor-pointer group"
                            onClick={() => setSelectedProduct({ item, branchId: item.locations?.[0]?.branchId || firstBranchId })}
                        >
                            {/* Image Container */}
                            <div className="relative h-[220px] md:h-[240px] w-full rounded-[18px] overflow-hidden bg-zinc-200">
                                {/* Trending Badge */}
                                <div
                                    className="absolute top-[14px] left-[14px] px-3 py-1.5 rounded-[12px] z-10 flex items-center justify-center min-w-[110px] h-[30px] gap-1.5"
                                    style={{ backgroundColor: config.theme.primary || '#14A842' }}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-3.5 h-3.5">
                                        <path d="M12 2L14.4 9.6L22 12L14.4 14.4L12 22L9.6 14.4L2 12L9.6 9.6L12 2Z" fill="white" />
                                    </svg>
                                    <span className="text-white text-[13px] font-normal leading-tight" style={{ fontFamily: 'Inter, sans-serif' }}>Trending Today</span>
                                </div>

                                <img
                                    src={item.images?.[0] || "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=1000&auto=format&fit=crop"}
                                    alt={item.name}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                            </div>

                            {/* Content */}
                            <div className="flex flex-col gap-2.5 px-1 pb-1">
                                <div className="flex justify-between items-start">
                                    <h3 className="text-[20px] md:text-[22px] font-medium text-black leading-tight line-clamp-1" style={{ fontFamily: '"Lexend", sans-serif' }}>
                                        {item.name}
                                    </h3>
                                    {/* Rating Badge */}
                                    {/* <div className="bg-[#14A842] rounded-[16px] px-2 py-0.5 flex items-center gap-1 h-[24px] min-w-[48px] justify-center text-white">
                                        <span className="text-[12px] font-normal" style={{ fontFamily: 'Inter, sans-serif' }}>4.0</span>
                                        <svg width="9" height="9" viewBox="0 0 15 15" fill="none" xmlns="http://www.w3.org/2000/svg">
                                            <path d="M7.58 1.25L9.64 5.42L14.25 6.09L10.92 9.34L11.71 13.93L7.58 11.76L3.45 13.93L4.24 9.34L0.91 6.09L5.52 5.42L7.58 1.25Z" fill="white" />
                                        </svg>
                                    </div> */}
                                </div>

                                <p className="text-[#727272] text-[14px] font-normal leading-relaxed line-clamp-2 h-[40px]" style={{ fontFamily: 'Inter, sans-serif' }}>
                                    {item.description || "Savor the most loved dishes from our Kitchen, Crafted with passion, love and served fresh"}
                                </p>

                                <div className="flex items-center gap-3 mt-0.5">
                                    <div className="flex items-center gap-1.5">
                                        {/* <div className="w-[16px] h-[16px] flex items-center justify-center">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <circle cx="12" cy="12" r="10" />
                                                <polyline points="12 6 12 12 16 14" />
                                            </svg>
                                        </div> */}
                                        {/* <span className="text-[#727272] text-[14px] font-normal" style={{ fontFamily: 'Inter, sans-serif' }}>25-45 mins</span> */}
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        {/* <div className="w-[16px] h-[16px] flex items-center justify-center">
                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="black" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                                                <circle cx="12" cy="10" r="3" />
                                            </svg>
                                        </div> */}
                                        {/* <span className="text-[#727272] text-[14px] font-normal" style={{ fontFamily: 'Inter, sans-serif' }}>1.5 km</span> */}
                                    </div>
                                </div>

                                <div className="flex items-center justify-between mt-1.5">
                                    <div className="flex items-center gap-1">
                                        <span className="text-black text-[20px] font-bold" style={{ fontFamily: 'Roboto, sans-serif' }}>₹{item.price}</span>
                                    </div>

                                    <button
                                        className="bg-white border-[1.2px] rounded-[12px] w-[80px] h-[40px] flex items-center justify-center transition-colors hover:bg-green-50"
                                        style={{ borderColor: `${config.theme.primary || '#14A842'}4D` }} // 30% opacity (4D in hex)
                                    >
                                        <span className="text-[16px] font-bold" style={{ fontFamily: 'Roboto, sans-serif', color: config.theme.primary || '#14A842' }}>+ Add</span>
                                    </button>
                                </div>
                            </div>
                        </div>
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
