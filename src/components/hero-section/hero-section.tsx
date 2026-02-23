"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { type CarouselApi } from "@/components/ui/carousel";
import { ArrowRight, ArrowLeft, Play, Pause } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { useWebsiteConfig } from "@/context/webconfig-context";
import SkeletonHero from "../skeletons/skeleton-hero";
import OrderNowModal from "@/components/modals/order-now-modal";
import Image from "next/image";
import HeroSectionIcon from "@/assets/svgs/herosection_icon.svg";
import { motion, AnimatePresence } from "framer-motion";
import OrderTypeToggle from "@/components/header/order-type-toggle";

const HeroSection = () => {
  const [api, setApi] = useState<CarouselApi>();
  const [isPlaying, setIsPlaying] = useState(true);
  const [isOrderNowOpen, setIsOrderNowOpen] = useState(false);
  const autoplayDelay = 4000;

  const { config, isLoading, error } = useWebsiteConfig();
  const heroSections = config.heroSections;
  const isTemplate2 =
    config.theme?.type?.toLowerCase() === "template-2" ||
    config.heroSections?.[0]?.type?.toLowerCase() === "template-2";
  const progressRefs = useRef<React.RefObject<HTMLDivElement | null>[]>([]);
  const reduxOrderType = useSelector((state: any) => state?.order?.orderType) as "pickup" | "delivery" | undefined;
  const [showOrderCard, setShowOrderCard] = useState(false);
  const orderCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (heroSections.length > 0) {
      progressRefs.current = heroSections.map(() =>
        React.createRef<HTMLDivElement>()
      );
    }
  }, [heroSections.length]);

  useEffect(() => {
    if (!api) return;

    const updateProgress = () => {
      const currentSnap = api.selectedScrollSnap();

      progressRefs.current.forEach((ref, _index) => {
        if (ref.current) {
          ref.current.style.width = "0%";
          ref.current.style.transition = "none";
        }
      });

      if (progressRefs.current[currentSnap]?.current) {
        requestAnimationFrame(() => {
          if (progressRefs.current[currentSnap]?.current) {
            progressRefs.current[
              currentSnap
            ].current.style.transition = `width ${autoplayDelay}ms linear`;
            progressRefs.current[currentSnap].current.style.width = "100%";
          }
        });
      }
    };

    updateProgress();
    api.on("select", updateProgress);

    return () => {
      api.off("select", updateProgress);
    };
  }, [api]);

  const scrollPrev = useCallback(() => {
    api?.scrollPrev();
  }, [api]);

  const scrollNext = useCallback(() => {
    api?.scrollNext();
  }, [api]);

  const toggleAutoplay = useCallback(() => {
    if (api) {
      const autoplayPlugin = api.plugins().autoplay;
      if (autoplayPlugin) {
        if (isPlaying) {
          autoplayPlugin.stop();
        } else {
          autoplayPlugin.play();
        }
        setIsPlaying(!isPlaying);
      }
    }
  }, [api, isPlaying]);

  const handleOrderNowClick = () => {
    setIsOrderNowOpen(true);
  };

  const openOrderNow = (_type?: string) => {
    setIsOrderNowOpen(true);
  };

  // Click-outside handler to close the inline order card
  useEffect(() => {
    if (!showOrderCard) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (orderCardRef.current && !orderCardRef.current.contains(e.target as Node)) {
        setShowOrderCard(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [showOrderCard]);

  if (isLoading) return <SkeletonHero />;
  if (error)
    return <div className="p-8 text-center">Error loading hero sections</div>;
  if (!heroSections || heroSections.length === 0) return null;

  return (
    <section className={`w-full ${isTemplate2 ? "bg-transparent -mt-[100px] relative z-30 [&_.overflow-hidden]:!overflow-visible" : "bg-white"}`}>
      <Carousel
        opts={{
          watchDrag: true,
          loop: true,
        }}
        plugins={[
          Autoplay({
            delay: autoplayDelay,
          }),
        ]}
        setApi={setApi}
      >
        <CarouselContent>
          {heroSections.map((section, index) => (
            <CarouselItem key={section.heroSectionId || section._id} className="pl-0">
              {section.type?.toLowerCase() === "template-2" ? (
                /* ── Template-2: Full-width background image with centered content ── */
                <div className="relative w-full h-screen overflow-hidden flex flex-col items-center justify-start pt-[200px] min-[2300px]:pt-[350px] pb-8">
                  {/* Background */}
                  <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{ backgroundImage: section.imageUrl ? `url(${section.imageUrl})` : undefined }}
                  />

                  {/* 2. Floating blurred particles */}
                  {[...Array(6)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="absolute rounded-full bg-white/10 blur-xl pointer-events-none"
                      style={{ width: `${40 + i * 20}px`, height: `${40 + i * 20}px`, left: `${8 + i * 16}%`, bottom: "-60px" }}
                      animate={{ y: [0, -(280 + i * 60)], opacity: [0, 0.5, 0] }}
                      transition={{ duration: 7 + i * 1.5, delay: i * 1.3, repeat: Infinity, ease: "easeOut" }}
                      {...({} as any)}
                    />
                  ))}

                  {/* Centered content */}
                  <div className="relative z-10 flex flex-col items-center justify-center text-center px-6 md:px-16 lg:px-24 gap-6 w-full max-w-4xl min-[2300px]:max-w-6xl mx-auto">
                    <div className="flex flex-col gap-4">
                      {/* 3. Word-split stagger on title */}
                      <h1 className="font-proxima text-3xl md:text-4xl lg:text-6xl min-[2300px]:text-7xl font-extrabold leading-tight text-white drop-shadow-lg">
                        {section.primaryHeading?.split(" ").map((word: string, i: number) => (
                          <motion.span
                            key={i}
                            className="inline-block mr-[0.25em]"
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.5, delay: 0.1 + i * 0.1, ease: "easeOut" }}
                            {...({} as any)}
                          >
                            {word}
                          </motion.span>
                        ))}
                      </h1>

                      {/* 4. Subtitle fade + slide */}
                      <motion.p
                        className="text-white/90 font-raleway text-lg md:text-xl min-[2300px]:text-3xl leading-relaxed drop-shadow"
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.7, delay: 0.55, ease: "easeOut" }}
                        {...({} as any)}
                      >
                        {section.secondaryHeading}
                      </motion.p>
                    </div>

                    {section.displayButton && (
                      <div ref={orderCardRef} className="flex flex-col items-center gap-4 w-full">
                        <motion.div
                          initial={{ opacity: 0, scale: 0.85 }}
                          animate={{ opacity: 1, scale: 1 }}
                          transition={{ duration: 0.5, delay: 0.45, ease: "easeOut" }}
                          {...({} as any)}
                        >
                          <OrderTypeToggle onAfterSelect={() => setShowOrderCard(true)} />
                        </motion.div>

                        <AnimatePresence>
                          {showOrderCard && (
                            <motion.div
                              className="w-full z-50 relative"
                              initial={{ opacity: 0, y: -10, scale: 0.97 }}
                              animate={{ opacity: 1, y: 0, scale: 1 }}
                              exit={{ opacity: 0, y: -10, scale: 0.97 }}
                              transition={{ duration: 0.25, ease: "easeOut" }}
                              {...({} as any)}
                            >
                              <OrderNowModal
                                inline
                                open={true}
                                onOpenChange={() => { }}
                                preSelectedOrderType={reduxOrderType || "delivery"}
                              />
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                /* ── Template-1: Split left-content / right-image layout (default) ── */
                <div className="flex flex-col-reverse md:flex-row w-full min-h-[500px] md:h-[600px] bg-white">
                  <div className="flex flex-col justify-center md:justify-start md:pt-[150px] w-full md:w-1/2 p-8 md:p-10 lg:p-16 lg:px-24 gap-8">
                    <div className="flex flex-col gap-4">
                      <h1 className="font-proxima text-3xl md:text-3xl lg:text-5xl font-extrabold leading-tight text-black">
                        {section.primaryHeading}
                      </h1>
                      <p className="text-gray-600 font-raleway text-lg md:text-base lg:text-xl leading-relaxed">
                        {section.secondaryHeading}
                      </p>
                    </div>

                    {section.displayButton && (
                      <div className="flex flex-col md:flex-row items-center md:items-start gap-4 w-full">
                        <div className="flex flex-col lg:flex-row justify-between gap-2 w-full">
                          <button
                            className="flex-shrink-0 flex items-center bg-primary hover:bg-primary-hover text-white group font-montserrat font-medium text-xs md:text-xs lg:text-sm transition-all shadow-lg hover:shadow-xl w-[110px] h-[50px] md:w-[100px] md:h-[40px] lg:w-[110px] lg:h-[50px] gap-[10px] rounded-[29px] pt-[12px] pr-[12px] pb-[12px] pl-[16px]"
                            onClick={handleOrderNowClick}
                          >
                            {section.buttonLabel}
                          </button>

                          <div className="flex-1 md:hidden flex items-center gap-2 bg-[#F5F5F5] backdrop-blur-sm p-1.5 pr-2 rounded-xl shadow-md border border-gray-100 min-w-0 relative mt-2">
                            <div className="absolute -top-3 right-0 bg-white text-green-600 font-bold text-[10px] px-2 py-0.5 rounded-full shadow-sm border border-gray-100 whitespace-nowrap z-20">
                              Rewards
                            </div>
                            <Image
                              src={HeroSectionIcon}
                              alt="Rewards Icon"
                              width={32}
                              height={32}
                              className="w-8 h-8 flex-shrink-0"
                            />
                            <div className="flex flex-col min-w-0">
                              <p className="text-xs font-bold text-gray-600 leading-tight truncate">
                                10+ Users <br />
                                <span className="text-gray-500 font-semibold text-[10px] whitespace-nowrap">Earned today</span>
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="w-full md:w-1/2 h-[300px] md:h-full relative overflow-hidden">
                    {section.imageUrl ? (
                      <div
                        className="w-full h-full bg-cover bg-center bg-no-repeat transition-transform duration-700 hover:scale-105"
                        style={{ backgroundImage: `url(${section.imageUrl})` }}
                      />
                    ) : (
                      <div className="w-full h-full bg-zinc-100 flex items-center justify-center">
                        <span className="text-zinc-400">No image available</span>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* the autoplay scroll bar thingy */}
        {/* <div className="absolute bottom-8 left-8 md:left-16 lg:left-24 z-10 flex flex-col md:flex-row justify-start items-center gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={scrollPrev}
              className="p-2 rounded-full bg-white/80 hover:bg-white text-primary shadow-md backdrop-blur-sm transition-colors"
              aria-label="Previous slide"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="flex justify-center gap-2">
              {heroSections.map((_, index) => (
                <div
                  key={index}
                  className="h-2 w-10 rounded-full bg-gray-200 overflow-hidden"
                >
                  <div
                    ref={progressRefs.current[index]}
                    className="h-full bg-primary"
                    style={{
                      width: "0%",
                    }}
                  />
                </div>
              ))}
            </div>

            <button
              onClick={scrollNext}
              className="p-2 rounded-full bg-white/80 hover:bg-white text-primary shadow-md backdrop-blur-sm transition-colors"
              aria-label="Next slide"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={toggleAutoplay}
            className="p-2 rounded-full bg-white/80 hover:bg-white text-gray-700 shadow-md backdrop-blur-sm border border-gray-100 transition-colors"
            aria-label={isPlaying ? "Pause autoplay" : "Play autoplay"}
          >
            {isPlaying ? (
               <Pause className="w-5 h-5" />
            ) : (
               <Play className="w-5 h-5" />
            )}
          </button>
        </div> */}

        {!isTemplate2 && (
          <div className="hidden md:absolute md:bottom-10 left-6 md:left-12 lg:left-20 z-10 md:flex items-center gap-4 bg-[#F5F5F5] backdrop-blur-sm py-2.5 px-4 pr-12 md:pr-20 rounded-2xl shadow-lg border border-gray-100 max-w-sm mt-8 md:-translate-y-2">
            <div className="absolute -top-3 right-4 bg-white text-green-600 font-bold text-xs px-3 py-1 rounded-full shadow-sm border border-gray-100">
              Rewards
            </div>
            <Image
              src={HeroSectionIcon}
              alt="Rewards Icon"
              width={48}
              height={48}
              className="w-12 h-12"
            />
            <div className="flex flex-col">
              <p className="text-sm font-bold text-gray-600 leading-tight">
                10+ Users Earned 1000 <br />
                <span className="text-gray-500 font-semibold">Rewards today</span>
              </p>
            </div>
          </div>
        )}
      </Carousel>

      <OrderNowModal open={isOrderNowOpen} onOpenChange={setIsOrderNowOpen} />
    </section>
  );
};

export default HeroSection;
