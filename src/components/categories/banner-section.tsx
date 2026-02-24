"use client";

import React, { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { useDispatch } from "react-redux";
import { Button } from "@/components/ui/button";
import { useWebsiteConfig } from "@/context/webconfig-context";
import { openOrderNowModal } from "@/store/slices/modal.slice";
import {
    Carousel,
    CarouselContent,
    CarouselItem,
    type CarouselApi,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { cn } from "@/lib/utils";

const BannerSection = () => {
    const dispatch = useDispatch();
    const { config } = useWebsiteConfig();
    const banners = config?.storySections || [];
    const [api, setApi] = useState<CarouselApi>();
    const [current, setCurrent] = useState(0);

    const onSelect = useCallback(() => {
        if (!api) return;
        setCurrent(api.selectedScrollSnap());
    }, [api]);

    useEffect(() => {
        if (!api || banners.length <= 1) return;
        api.on("select", onSelect);

        // Manual Autoplay with Pendulum/Ping-Pong effect (1-2-3-2-1)
        let direction = 1; // 1 for forward, -1 for backward
        const interval = setInterval(() => {
            if (direction === 1) {
                if (api.canScrollNext()) {
                    api.scrollNext();
                } else {
                    direction = -1;
                    api.scrollPrev();
                }
            } else {
                if (api.canScrollPrev()) {
                    api.scrollPrev();
                } else {
                    direction = 1;
                    api.scrollNext();
                }
            }
        }, 5000);

        return () => {
            api.off("select", onSelect);
            clearInterval(interval);
        };
    }, [api, onSelect, banners.length]);

    if (banners.length === 0) return null;

    return (
        <section className="w-full bg-white py-8 md:py-12 px-0 overflow-hidden">
            <Carousel
                setApi={setApi}
                opts={{
                    align: "start",
                    loop: false,
                    skipSnaps: false,
                }}
                className="w-full"
            >
                <CarouselContent className="-ml-4 md:-ml-6 -mr-4 md:-mr-6">
                    {banners.map((banner: any, index: number) => {
                        const isActive = current === index;

                        return (
                            <CarouselItem
                                key={banner._id || index}
                                className={cn(
                                    "transition-all duration-500 ease-in-out",
                                    banners.length === 1
                                        ? "basis-full px-4 md:px-6"
                                        : "basis-[92%] md:basis-[88%] lg:basis-[82%] pl-4 md:pl-6"
                                )}
                                style={{
                                    transform: (isActive || banners.length === 1) ? "scale(1)" : "scale(0.98)",
                                    opacity: 1,
                                }}
                            >
                                <div
                                    className={cn(
                                        "relative w-full overflow-hidden aspect-[2/1] md:aspect-[3.5/1] min-h-[150px] flex items-center transition-all duration-500",
                                        (index === 0 && banners.length > 1) ? "rounded-l-none" : "rounded-l-[1.5rem] md:rounded-l-[2rem]",
                                        index === banners.length - 1 && banners.length > 1 ? "rounded-r-none" : "rounded-r-[1.5rem] md:rounded-r-[2rem]",
                                        isActive ? "shadow-xl" : "shadow-md"
                                    )}
                                    style={{ backgroundColor: banner.bgColor || '#111' }}
                                >
                                    {/* Background Image with Ken Burns effect when active */}
                                    {banner.imageUrl && (
                                        <div className={cn(
                                            "absolute inset-0 z-0 transition-transform duration-[8000ms] ease-linear",
                                            isActive ? "scale-110" : "scale-100"
                                        )}>
                                            <Image
                                                src={banner.imageUrl}
                                                alt={banner.heading || "Banner Background"}
                                                fill
                                                className="object-cover object-center"
                                                priority={index === 0}
                                            />
                                        </div>
                                    )}

                                    {/* No dark overlay as requested */}

                                    {/* Content Overlay */}
                                    <div className="relative z-10 w-full pl-6 md:pl-12 lg:pl-20 pr-2 md:pr-4 lg:pr-6 py-8 flex justify-end">
                                        <div className="max-w-[50%] sm:max-w-[55%] md:max-w-[40%] lg:max-w-[32%] flex flex-col items-start text-left space-y-1.5 md:space-y-4">
                                            <div className="space-y-1 md:space-y-2">
                                                <h2
                                                    className="text-[16px] sm:text-[20px] md:text-[36px] lg:text-[48px] xl:text-[56px] font-lexend font-bold leading-tight"
                                                    style={{
                                                        color: banner.headerColor || '#FFFFFF',
                                                        textShadow: '0 2px 10px rgba(0,0,0,0.3)'
                                                    }}
                                                >
                                                    {banner.heading}
                                                </h2>
                                                <div className="h-1 w-12 md:w-20 bg-primary/80 rounded-full" style={{ backgroundColor: config.theme.primary }} />
                                            </div>

                                            <p
                                                className="text-[9px] sm:text-[11px] md:text-[16px] lg:text-[20px] font-inter font-medium leading-relaxed opacity-90"
                                                style={{
                                                    color: banner.headerColor || '#FFFFFF',
                                                    textShadow: '0 1px 4px rgba(0,0,0,0.4)'
                                                }}
                                            >
                                                {banner.content}
                                            </p>

                                            <Button
                                                className="group relative overflow-hidden bg-primary hover:bg-primary/90 text-white rounded-full px-2.5 py-1 md:px-6 md:py-4 lg:px-5 lg:py-4 text-[7px] sm:text-[8px] md:text-xs lg:text-sm font-bold shadow-[0px_3px_0px_0px_#000000] transition-all hover:scale-105 active:scale-95 h-auto"
                                                style={{
                                                    backgroundColor: config.theme.primary || '#009F4F',
                                                }}
                                                onClick={() => dispatch(openOrderNowModal())}
                                            >
                                                <span className="relative z-10 flex items-center gap-1 md:gap-2">
                                                    Order Now
                                                    <svg className="w-2.5 h-2.5 md:w-4 md:h-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                                                    </svg>
                                                </span>
                                            </Button>
                                        </div>
                                    </div>
                                </div>
                            </CarouselItem>
                        );
                    })}
                </CarouselContent>

                {/* Custom Page Dots - Only show if more than one banner */}
                {banners.length > 1 && (
                    <div className="flex justify-center gap-2 mt-6 md:mt-10">
                        {banners.map((_: any, i: number) => (
                            <button
                                key={i}
                                onClick={() => api?.scrollTo(i)}
                                className={cn(
                                    "h-1.5 transition-all duration-300 rounded-full",
                                    current === i ? "w-8 bg-primary" : "w-2 bg-zinc-300 hover:bg-zinc-400"
                                )}
                                style={current === i ? { backgroundColor: config.theme.primary } : {}}
                            />
                        ))}
                    </div>
                )}
            </Carousel>
        </section>
    );
};

export default BannerSection;
