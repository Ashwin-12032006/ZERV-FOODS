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

    // 2. Fetch all categories globally (ignoring branch filter initially)
    const { data: categoriesData, isLoading: categoriesLoading } = useQuery({
        queryKey: ["all-categories-global"],
        queryFn: () => MenuService.getCategoriesByBranchId(),
    });

    const categories = categoriesData?.data?.items || [];
    console.log("Categories Section Data:", categories);

    if (branchesLoading || (firstBranchId && categoriesLoading)) {
        return (
            <section className="py-12 md:py-16 w-full px-4 md:px-8 bg-white">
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
                            <div className="w-20 h-20 md:w-32 md:h-32 bg-zinc-50 animate-pulse rounded-full" />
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
            className="py-8 md:py-16 w-full px-4 md:px-8 bg-white"
        >
            <Carousel
                opts={{
                    align: "start", // Align items to the start of the container
                    dragFree: false, // Set to false to snap to items (click next -> scroll 1 item)
                    loop: false, // Stop at the end (no infinite scrolling)
                }}
                className="w-full px-[2.5%]"
            >
                <div className="flex justify-between items-center mb-6 md:mb-14">
                    <MotionDiv
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.2, duration: 0.5 }}
                    >
                        <h2 className="text-lg md:text-4xl font-bold font-lexend text-zinc-900 tracking-tight">
                            Categories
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
                        <CarouselPrevious className="static translate-y-0 translate-x-0 h-8 w-8 md:h-10 md:w-10 rounded-full border-none bg-primary text-white hover:bg-primary/90 disabled:bg-zinc-100 disabled:text-zinc-400 disabled:opacity-100 transition-all duration-300" />
                        <CarouselNext className="static translate-y-0 translate-x-0 h-8 w-8 md:h-10 md:w-10 rounded-full border-none bg-primary text-white hover:bg-primary/90 disabled:bg-zinc-100 disabled:text-zinc-400 disabled:opacity-100 transition-all duration-300" />
                    </MotionDiv>
                </div>

                <MotionDiv
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4, duration: 0.5 }}
                >
                    {/* Carousel Content Container - Holds all scrollable items */}
                    <CarouselContent className="-ml-3 md:-ml-6">
                        {/* 
                            Logic for 2-row layout:
                            1. Calculate total columns needed: ceil(total_items / 2 rows)
                            2. Create an array of that length to map over
                        */}
                        {Array.from({ length: Math.ceil(categories.length / 2) }).map((_, index) => (
                            <CarouselItem
                                key={index}
                                // Layout: 3 columns on mobile (basis-1/3), 6 columns on desktop (basis-1/6)
                                // This ensures 6 items * 2 rows = 12 items visible on desktop
                                className="pl-3 md:pl-6 basis-1/3 md:basis-1/6"
                            >
                                <div className="flex flex-col gap-4 md:gap-13">
                                    {/* 
                                        Slice 2 items for this column (index * 2, index * 2 + 2)
                                        This creates the vertical stacking (Top Item, Bottom Item)
                                    */}
                                    {categories.slice(index * 2, index * 2 + 2).map((category: any, innerIndex: number) => (
                                        <CategoryCard
                                            key={category.categoryId}
                                            category={category}
                                            branchId={firstBranchId}
                                            index={innerIndex}
                                        />
                                    ))}
                                </div>
                            </CarouselItem>
                        ))}
                    </CarouselContent>
                </MotionDiv>
            </Carousel>
        </MotionSection>
    );
};

export default CategorySection;
