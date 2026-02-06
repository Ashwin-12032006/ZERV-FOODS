"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { MenuService } from "@/services/menu.service";
import MenuItemCard from "../menu-item-card/menu-item-card";
import SkeletonMenuItem from "../skeletons/skeleton-menu-item";
import { ArrowRight } from "lucide-react";
import Link from "next/link";

import { useDispatch } from "react-redux";
import { openItemDetailsModal } from "@/store/slices/modal.slice";

import FeaturedProductCard from "./featured-product-card";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";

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

  if (branchesLoading || (firstBranchId && productsLoading)) {
    return (
      <section className="py-12 px-4 md:px-0 max-w-7xl mx-auto">
        <div className="flex justify-between items-end mb-8">
          <div className="space-y-2">
            <div className="h-8 w-48 bg-gray-200 animate-pulse rounded" />
            <div className="h-4 w-64 bg-gray-100 animate-pulse rounded" />
          </div>
        </div>

        {/* Mobile Skeleton */}
        <div className="flex md:hidden gap-4 overflow-hidden mb-8">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="min-w-[45%] aspect-square bg-gray-100 animate-pulse rounded-2xl" />
          ))}
        </div>

        {/* Desktop Skeleton */}
        <div className="hidden md:grid grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="aspect-square bg-gray-100 animate-pulse rounded-3xl" />
          ))}
        </div>
      </section>
    );
  }

  if (!featuredItems.length) return null;

  return (
    <section className="py-12 px-4 md:px-0 max-w-7xl mx-auto overflow-hidden">
      <div className="flex justify-between items-end mb-8">
        <div className="space-y-2">
          <h2 className="text-3xl md:text-3xl font-bold font-montserrat text-zinc-900 leading-tight">
            Featured Favorites
          </h2>
          <p className="text-zinc-600 font-inter text-base">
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

      {/* Mobile Swipeable View */}
      <div className="md:hidden -mx-4 px-4 overflow-visible">
        <Carousel
          opts={{
            align: "start",
            dragFree: true,
          }}
          className="w-full"
        >
          <CarouselContent className="-ml-3 md:-ml-4">
            {featuredItems.map((item: any) => (
              <CarouselItem key={item.productId} className="pl-3 md:pl-4 basis-[42%] sm:basis-[35%]">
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
      <div className="hidden md:grid grid-cols-3 lg:grid-cols-4 gap-6">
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
