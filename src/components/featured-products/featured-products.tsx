"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { MenuService } from "@/services/menu.service";
import MenuItemCard from "../menu-item-card/menu-item-card";
import SkeletonMenuItem from "../skeletons/skeleton-menu-item";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

const FeaturedProducts = () => {
    // 1. Fetch all branches to get a default branchId
    const { data: branchesData, isLoading: branchesLoading } = useQuery({
        queryKey: ["all-branches-featured"],
        queryFn: MenuService.getAllBranches,
    });

    const firstBranchId = branchesData?.data?.items?.[0]?.branchId;

    // 2. Fetch products for the first branch
    const { data: productsData, isLoading: productsLoading } = useQuery({
        queryKey: ["featured-products", firstBranchId],
        queryFn: () => firstBranchId ? MenuService.getProductsByBranchAvailability(firstBranchId) : null,
        enabled: !!firstBranchId,
    });

    const featuredItems = productsData?.data?.items?.filter((item: any) => item.isFeatured).slice(0, 4) || [];

    if (branchesLoading || (firstBranchId && productsLoading)) {
        return (
            <section className="py-12 px-4 md:px-0 max-w-screen-2xl mx-auto">
                <div className="flex justify-between items-end mb-8">
                    <div className="space-y-2">
                        <div className="h-8 w-48 bg-gray-200 animate-pulse rounded" />
                        <div className="h-4 w-64 bg-gray-100 animate-pulse rounded" />
                    </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
                    {[...Array(4)].map((_, i) => (
                        <SkeletonMenuItem key={i} />
                    ))}
                </div>
            </section>
        );
    }

    if (!featuredItems.length) return null;

    return (
        <section className="py-12 px-4 md:px-0 max-w-screen-2xl mx-auto">
            <div className="flex justify-between items-end mb-8">
                <div className="space-y-2">
                    <h2 className="text-3xl md:text-4xl font-bold font-montserrat text-zinc-900">
                        Featured Favorites
                    </h2>
                    <p className="text-zinc-600 font-inter text-lg">
                        Our most loved dishes, prepared fresh just for you.
                    </p>
                </div>
                <Link
                    href={`/menu?branchId=${firstBranchId}`}
                    className="hidden md:flex items-center gap-2 text-primary font-semibold hover:underline group"
                >
                    View Full Menu
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {featuredItems.map((item: any) => (
                    <MenuItemCard
                        key={item.productId}
                        item={{
                            ...item,
                            name: item.productName,
                        }}
                        branchId={firstBranchId}
                        onPressCard={() => { }} // Using internal modal of MenuItemCard
                    />
                ))}
            </div>

            <div className="mt-8 md:hidden text-center">
                <Link
                    href={`/menu?branchId=${firstBranchId}`}
                    className="inline-flex items-center gap-2 text-primary font-semibold hover:underline group"
                >
                    View Full Menu
                    <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
                </Link>
            </div>
        </section>
    );
};

export default FeaturedProducts;
