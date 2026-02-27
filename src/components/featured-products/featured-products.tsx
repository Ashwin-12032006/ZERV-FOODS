"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { useSelector } from "react-redux";
import { MenuService } from "@/services/menu.service";
import MenuItemCard from "../menu-item-card/menu-item-card";
import SkeletonMenuItem from "../skeletons/skeleton-menu-item";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { offerZone } from "@/assets/pngs";


import { useWebsiteConfig } from "@/context/webconfig-context";

import FeaturedProductCard from "./featured-product-card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import { motion } from "framer-motion";

const FeaturedProducts = () => {
  const selectedBranchId = useSelector((state: any) => state?.order?.selectedBranchData?.branchId);
  const cartBranchId = useSelector((state: any) => state?.order?.cart?.branchId);

  // 1. Fetch all branches to get a default branchId (use branchId, not _id)
  const { data: branchesData, isLoading: branchesLoading } = useQuery({
    queryKey: ["all-branches-featured"],
    queryFn: MenuService.getAllBranches,
  });

  const firstBranchId = branchesData?.data?.items?.[0]?.branchId ?? null;
  // Use cart branch when cart has one, else selected branch, else first branch from API
  const effectiveBranchId = cartBranchId || selectedBranchId || firstBranchId;

  // 2. Fetch products globally (ignoring branch filter initially)
  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ["all-products-global"],
    queryFn: () => MenuService.getProductsByBranchAvailability(),
  });

  const { config } = useWebsiteConfig();
  const [isDesktop, setIsDesktop] = React.useState(false);

  React.useEffect(() => {
    const checkDesktop = () => setIsDesktop(window.innerWidth >= 768);
    checkDesktop();
    window.addEventListener("resize", checkDesktop);
    return () => window.removeEventListener("resize", checkDesktop);
  }, []);

  const featuredItems =
    productsData?.data?.items || [];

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

  if (branchesLoading || (effectiveBranchId && productsLoading)) {
    return (
      <section className="py-16 px-[5%] max-w-[1892px] mx-auto">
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
    <section className="py-8 md:py-16 w-full max-w-full mx-auto bg-white">
      {/* Header */}
      <div className="flex justify-between items-end mb-6 px-[5%]">
        <div>
          <h2
            className="text-3xl md:text-[40px] font-black italic font-graphik leading-none tracking-normal"
            style={{ color: config.theme.primary }}
          >
            Offer <span className="text-zinc-950 font-lexend font-bold not-italic">Zone</span>
          </h2>
          <p className="text-zinc-800 font-inter text-xs md:text-sm mt-2 max-w-2xl">
            Savor the most loved dishes from our Kitchen, Crafted with passion, love and served fresh
          </p>
        </div>
        <Link
          href={`/menu?branchId=${effectiveBranchId}`}
          className="hidden md:flex items-center gap-1 font-semibold transition-colors hover:opacity-80"
          style={{ color: config.theme.primary }}
        >
          <span className="text-[13px] md:text-[16px] font-medium leading-none" style={{ fontFamily: 'Inter, sans-serif' }}>See all</span>
          <div className="w-1.5 h-1.5 relative border-[1.5px] border-[#14A842] rotate-45 group-hover:translate-x-1 transition-transform border-b-0 border-l-0" />
        </Link>
      </div>

      {/* Main Content Container - Offer Zone Background */}
      <div className="relative z-10 w-full py-6 md:py-12 overflow-hidden flex flex-col md:flex-row gap-2 items-center">

        {/* Background Image */}
        <div className="absolute inset-0 w-full h-full z-0">
          <img
            src={offerZone.src}
            alt="Offer Zone Background"
            className="w-full h-full object-cover"
          />
        </div>

        {/* Fixed Title Section for Desktop */}
        <div className="hidden md:flex absolute left-0 top-0 bottom-0 z-20 w-[22%] lg:w-[25%] flex-col justify-center pl-8 lg:pl-12 2xl:pl-16 text-white pointer-events-none">
          <div className="relative z-10 space-y-1">
            <h2 className="text-xl lg:text-3xl xl:text-4xl 2xl:text-5xl font-bold font-lexend leading-[1.29] lg:leading-[1.30] 2xl:leading-[1.35] drop-shadow-[0px_8.41px_8.63px_rgba(76,76,76,0.65)]">
              Save Big<br />
              on Your<br />
              Today Meal
            </h2>
          </div>
        </div>

        <div className="w-full relative z-10 px-0">
          <Carousel
            opts={{
              align: "start",
              dragFree: true,
            }}
            className="w-full"
            // Apply mask only on desktop to allow products to "go behind" the fixed text smoothly
            style={isDesktop ? {
              maskImage: typeof window !== 'undefined' && window.innerWidth >= 1024
                ? "linear-gradient(to right, transparent 25%, black 25%)"
                : "linear-gradient(to right, transparent 22%, black 22%)",
              WebkitMaskImage: typeof window !== 'undefined' && window.innerWidth >= 1024
                ? "linear-gradient(to right, transparent 25%, black 25%)"
                : "linear-gradient(to right, transparent 22%, black 22%)",
            } : {}}
          >
            <CarouselContent className="ml-0">
              {/* Spacer Item to leave room for the fixed text at the start */}
              <CarouselItem className="hidden md:block basis-[22%] lg:basis-[25%] pointer-events-none opacity-0" />

              {featuredItems.map((item: any) => (
                <CarouselItem key={item.productId} className="pl-3 md:pl-4 basis-[60%] md:basis-[38%] lg:basis-[22%]">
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
                    branchId={effectiveBranchId ?? (item.locations?.[0]?.branchId || firstBranchId)}
                  />
                </CarouselItem>
              ))}
            </CarouselContent>
            {featuredItems.length > 2 && (
              <div className="hidden md:flex gap-2 absolute -top-12 right-0">
                {/* Navigation buttons */}
              </div>
            )}
          </Carousel>
        </div>

      </div>

      {/* <Link
        href={`/menu?branchId=${firstBranchId}`}
        className="font-semibold text-sm flex items-center justify-center gap-1 hover:opacity-80 transition-opacity"
        style={{ color: config.theme.primary }}
      >
        See all
        <ArrowRight className="w-4 h-4" />
      </Link> */}

    </section>
  );
};


export default FeaturedProducts;

