"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { MenuService } from "@/services/menu.service";
import MenuItemCard from "../menu-item-card/menu-item-card";
import SkeletonMenuItem from "../skeletons/skeleton-menu-item";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";

import { useDispatch } from "react-redux";
import { openItemDetailsModal } from "@/store/slices/modal.slice";

import FeaturedProductCard from "./featured-product-card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { motion } from "framer-motion";

const FeaturedProducts = () => {
  // 1. Fetch all branches to get a default branchId
  const { data: branchesData, isLoading: branchesLoading } = useQuery({
    queryKey: ["all-branches-featured"],
    queryFn: MenuService.getAllBranches,
  });

  const firstBranchId = branchesData?.data?.items?.[0]?.branchId;

  // 2. Fetch products globally (ignoring branch filter initially)
  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ["all-products-global"],
    queryFn: () => MenuService.getProductsByBranchAvailability(),
  });

  const dispatch = useDispatch();

  const featuredItems =
    productsData?.data?.items?.filter((item: any) => item.isFeatured).slice(0, 8) || [];

  console.log("Featured Products Data:", featuredItems);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  if (branchesLoading || (firstBranchId && productsLoading)) {
    return (
      <section className="py-16 px-4 md:px-0 max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-10">
          <div className="space-y-3">
            <div className="h-10 w-64 bg-zinc-100 animate-pulse rounded-lg" />
            <div className="h-4 w-80 bg-zinc-50 animate-pulse rounded-md" />
          </div>
        </div>
        <div className="hidden md:grid grid-cols-3 lg:grid-cols-4 gap-8">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="aspect-square bg-zinc-50 animate-pulse rounded-[2.5rem]" />
          ))}
        </div>
      </section>
    );
  }

  if (!featuredItems.length) return null;

  return (
    <section className="py-8 md:py-16 px-4 md:px-0 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex justify-between items-end mb-6">
        <div>
          <h2 className="text-3xl md:text-5xl font-black font-montserrat text-[#3FC060] leading-tight">
            Offer <span className="text-zinc-950">Zone</span>
          </h2>
          <p className="text-zinc-500 font-inter text-sm md:text-base mt-2 max-w-2xl">
            Savor the most loved dishes from our Kitchen, Crafted with passion, love and served fresh
          </p>
        </div>
        <Link
          href={`/menu?branchId=${firstBranchId}`}
          className="hidden md:flex items-center gap-1 text-[#40C060] font-semibold hover:text-[#35a350] transition-colors"
        >
          See all
          <ArrowRight className="w-4 h-4 ml-1" />
        </Link>
      </div>

      {/* Main Content Container - Green Background */}
      <div className="relative w-full bg-[#3FC060] rounded-[2rem] p-6 md:p-12 overflow-hidden flex flex-col md:flex-row gap-2 items-center">
        
        {/* Decorative Background Elements (Simple CSS fallback for now) */}
        <div className="absolute top-0 right-0 w-full h-full opacity-10 pointer-events-none">
             <div className="absolute top-10 left-10 w-32 h-1 bg-white rotate-45" />
             <div className="absolute bottom-10 right-10 w-48 h-1 bg-white -rotate-12" />
             {/* Add more geometric decorations if needed */}
        </div>

        {/* Left Content - Desktop Only Text */}
        <div className="hidden md:block w-[28%] relative z-10 text-white space-y-2">
            <h2 className="text-6xl font-bold leading-tight drop-shadow-md">
                Save Big<br />
                ony Your<br />
                Today Meal
            </h2>
        </div>

        {/* Right Content - Scrollable Cards */}
        <div className="w-full md:w-[72%] relative z-10">
           <Carousel
              opts={{
                align: "start",
                dragFree: true,
              }}
              className="w-full"
            >
              <CarouselContent className="-ml-4">
                {featuredItems.map((item: any) => (
                  <CarouselItem key={item.productId} className="pl-4 basis-[85%] md:basis-[45%] lg:basis-[40%]">
                    <FeaturedProductCard
                      key={item.productId}
                      item={{
                        ...item,
                        name: item.productName,
                        // Mock data for new UI elements if missing
                        rating: "4.0",
                        time: "25-45 mins",
                        distance: "1.5 km",
                        isBestSeller: true
                      }}
                      branchId={firstBranchId}
                      onPressCard={() => {
                        dispatch(
                          openItemDetailsModal({
                            productId: item.productId,
                            branchId: firstBranchId,
                          })
                        );
                      }}
                    />
                  </CarouselItem>
                ))}
              </CarouselContent>
              {featuredItems.length > 2 && (
                   <div className="hidden md:flex gap-2 absolute -top-12 right-0">
                      {/* Navigation buttons could go here if needed, but user didn't ask for them specifically */}
                   </div>
              )}
            </Carousel>
        </div>

      </div>

      <div className="mt-6 md:hidden text-center">
        <Link
          href={`/menu?branchId=${firstBranchId}`}
          className="text-[#40C060] font-semibold text-sm flex items-center justify-center gap-1"
        >
          See all
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

    </section>
  );
};


export default FeaturedProducts;

