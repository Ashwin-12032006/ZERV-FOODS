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

  // 2. Fetch products for the first branch    
  const { data: productsData, isLoading: productsLoading } = useQuery({
    queryKey: ["featured-products", firstBranchId],
    queryFn: () => firstBranchId ? MenuService.getProductsByBranchAvailability(firstBranchId) : null,
    enabled: !!firstBranchId,
  });

  const dispatch = useDispatch();

  const featuredItems =
    productsData?.data?.items?.filter((item: any) => item.isFeatured).slice(0, 8) || [];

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
    <section className="relative pt-5 pb-10 px-4 md:px-0 max-w-7xl mx-auto overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-1/4 -right-20 w-80 h-80 bg-primary/5 blur-[100px] rounded-full -z-10" />
      <div className="absolute bottom-1/4 -left-20 w-80 h-80 bg-orange-200/10 blur-[100px] rounded-full -z-10" />

      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6 mb-12">
        <div className="space-y-3">
          {(() => {
            const MotionDiv = motion.div as any;
            const MotionH2 = motion.h2 as any;
            const MotionP = motion.p as any;
            return (
              <>
                <MotionDiv
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  className="flex items-center gap-2 text-primary font-bold tracking-widest uppercase text-xs"
                >
                  <Sparkles className="w-4 h-4 fill-primary" />
                  <span>Chef's Choice</span>
                </MotionDiv>
                <MotionH2
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.1 }}
                  className="text-4xl md:text-5xl font-black font-montserrat text-zinc-950 leading-tight"
                >
                  Featured <span className="text-primary italic">Favorites</span>
                </MotionH2>
                <MotionP
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: 0.2 }}
                  className="text-zinc-500 font-inter text-lg max-w-xl"
                >
                  Savor the most loved dishes from our kitchen, crafted with passion and served fresh.
                </MotionP>
              </>
            );
          })()}
        </div>

        {(() => {
          const MotionDiv = motion.div as any;
          return (
            <MotionDiv
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <Link
                href={`/menu?branchId=${firstBranchId}`}
                className="hidden md:flex items-center gap-3 bg-zinc-950 text-white px-8 py-4 rounded-2xl font-bold hover:bg-primary transition-all group shadow-xl hover:shadow-primary/20"
              >
                Explore Full Menu
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-2" />
              </Link>
            </MotionDiv>
          );
        })()}
      </div>

      {/* Mobile Swipeable View */}
      <div className="md:hidden -mx-4 px-4 overflow-visible">
        <Carousel
          opts={{
            align: "start",
            dragFree: true,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-4">
            {featuredItems.map((item: any) => (
              <CarouselItem key={item.productId} className="pl-4 basis-[48%] sm:basis-[40%]">
                <FeaturedProductCard
                  item={{
                    ...item,
                    name: item.productName,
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
        </Carousel>
      </div>

      {/* Desktop Grid View */}
      {(() => {
        const MotionDiv = motion.div as any;
        return (
          <MotionDiv
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="hidden md:grid grid-cols-3 lg:grid-cols-4 gap-8"
          >
            {featuredItems.map((item: any) => (
              <FeaturedProductCard
                key={item.productId}
                item={{
                  ...item,
                  name: item.productName,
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
            ))}
          </MotionDiv>
        );
      })()}

      <div className="mt-12 md:hidden">
        <Link
          href={`/menu?branchId=${firstBranchId}`}
          className="flex items-center justify-center gap-3 bg-zinc-950 text-white px-8 py-4 rounded-2xl font-bold hover:bg-primary transition-all group"
        >
          Explore Full Menu
          <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-2" />
        </Link>
      </div>
    </section>
  );
};

export default FeaturedProducts;

