"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { MenuService } from "@/services/menu.service";
import CategoryCard from "./category-card";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    CarouselNext,
    CarouselPrevious,
} from "@/components/ui/carousel";
import { motion } from "framer-motion";

const CategorySection = () => {
    // 1. Fetch all branches to get a default branchId
    const { data: branchesData, isLoading: branchesLoading } = useQuery({
        queryKey: ["all-branches-categories"],
        queryFn: MenuService.getAllBranches,
    });

    const firstBranchId = branchesData?.data?.items?.[0]?.branchId;

    // 2. Fetch all categories for the first branch (no limit, for carousel)
    const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
        queryKey: ["categories", firstBranchId],
        queryFn: () => firstBranchId ? MenuService.getCategoriesByBranchId(firstBranchId) : null,
        enabled: !!firstBranchId,
    });

    const categories = categoriesData?.data?.items || [];

    if (branchesLoading || (firstBranchId && categoriesLoading)) {
        return (
            <section className="py-12 md:py-16 px-4 max-w-7xl mx-auto">
                <div className="flex justify-between items-center mb-10">
                    <div className="space-y-2">
                        <div className="h-8 w-48 bg-zinc-100 animate-pulse rounded-lg" />
                    </div>
                    <div className="flex gap-2">
                        <div className="w-10 h-10 rounded-full bg-zinc-100 animate-pulse" />
                        <div className="w-10 h-10 rounded-full bg-zinc-100 animate-pulse" />
                    </div>
                </div>
                <div className="flex gap-4 overflow-hidden">
                    {[...Array(6)].map((_, i) => (
                        <div key={i} className="flex flex-col items-center gap-3 shrink-0">
                            <div className="w-20 h-20 md:w-44 md:h-44 bg-zinc-50 animate-pulse rounded-2xl" />
                            <div className="h-3 w-16 md:h-4 md:w-24 bg-zinc-50 animate-pulse rounded-md" />
                        </div>
                    ))}
                </div>
            </section>
        );
    }

    if (!categories.length) return null;

    const MotionSection = motion.section as any;
    const MotionDiv = motion.div as any;

    return (
        <MotionSection
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.5 }}
            className="py-8 md:py-16 px-4 max-w-7xl mx-auto"
        >
            <Carousel
                opts={{
                    align: "start",
                    dragFree: true,
                }}
                className="w-full"
            >
                <div className="flex justify-between items-center mb-6 md:mb-14">
                    <MotionDiv
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                    >
                        <h2 className="text-lg md:text-4xl font-bold text-zinc-900 tracking-tight">
                            Order our best food options
                        </h2>
                    </MotionDiv>

                    {/* Custom Navigation Buttons Positioned Right */}
                    <MotionDiv
                        initial={{ opacity: 0, x: 20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                        className="hidden md:flex gap-4 shrink-0"
                    >
                        <CarouselPrevious className="static translate-y-0 translate-x-0 h-8 w-8 md:h-12 md:w-12 rounded-full border md:border-2 border-zinc-200 bg-white shadow-sm hover:bg-primary hover:text-white hover:border-primary transition-all duration-300" />
                        <CarouselNext className="static translate-y-0 translate-x-0 h-8 w-8 md:h-12 md:w-12 rounded-full border md:border-2 border-zinc-200 bg-white shadow-sm hover:bg-primary hover:text-white hover:border-primary transition-all duration-300" />
                    </MotionDiv>
                </div>

                <MotionDiv
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                >
                    <CarouselContent className="-ml-3 md:-ml-6">
                        {categories.map((category: any) => (
                            <CarouselItem key={category.categoryId} className="pl-3 md:pl-6 basis-auto">
                                <CategoryCard
                                    category={category}
                                    branchId={firstBranchId}
                                />
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                </MotionDiv>
            </Carousel>
        </MotionSection>
    );
};

export default CategorySection;
