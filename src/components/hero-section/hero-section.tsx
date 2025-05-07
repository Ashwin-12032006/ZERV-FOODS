"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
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

const HeroSection = () => {
  const [api, setApi] = useState<CarouselApi>();
  const [isPlaying, setIsPlaying] = useState(true);
  const [isOrderNowOpen, setIsOrderNowOpen] = useState(false);
  const autoplayDelay = 4000;

  const { config, isLoading, error } = useWebsiteConfig();
  const heroSections = config.heroSections;
  const progressRefs = useRef<React.RefObject<HTMLDivElement | null>[]>([]);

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

  if (isLoading) return <SkeletonHero />;
  if (error)
    return <div className="p-8 text-center">Error loading hero sections</div>;
  if (!heroSections || heroSections.length === 0) return null;

  return (
    <section className="bg-white rounded-lg py-4 px-4 md:px-0">
      <Carousel
        opts={{
          watchDrag: false,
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
            <CarouselItem key={section.heroSectionId || section._id}>
              <div className="flex flex-col items-center justify-between md:flex-row gap-6 px-0 md:px-4">
                <div className="flex flex-col gap-4 max-w-[588px] p-0 md:p-10">
                  <div className="flex flex-col gap-2 ">
                    <h1 className="font-montserrat text-4xl md:text-5xl font-bold">
                      {section.primaryHeading}
                    </h1>
                    <p className="text-gray-700 font-inter text-lg">
                      {section.secondaryHeading}
                    </p>
                  </div>

                  {section.displayButton && (
                    <div>
                      <button
                        className="flex items-center border-2 border-transparent gap-2 h-fit rounded-lg px-2 md:px-4 py-1 md:py-2 bg-primary hover:bg-primary-hover text-white group font-montserrat font-medium"
                        onClick={handleOrderNowClick}
                      >
                        {section.buttonLabel}
                        <ArrowRight className="transition-transform group-hover:translate-x-1" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="hidden md:block w-[750px] h-[500px] aspect-auto rounded-lg" style={{
                  backgroundImage: `url(${section.imageUrl})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                  backgroundRepeat: 'no-repeat',
                }}>
                  {!section.imageUrl && (
                    <div className="w-[750px] h-[500px] bg-zinc-300 rounded-lg flex items-center justify-center">
                    <span className="text-zinc-500">No image available</span>
                  </div>
                  )}
                </div>

                <div className="block md:hidden max-w-[750px] max-h-[500px] aspect-auto rounded-lg">
                  {section.imageUrl ? (
                    <img
                      src={section.imageUrl}
                      alt={section.primaryHeading}
                      className="w-full h-auto object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-[750px] h-[500px] bg-zinc-300 rounded-lg flex items-center justify-center">
                      <span className="text-zinc-500">No image available</span>
                    </div>
                  )}
                </div>
              </div>
            </CarouselItem>
          ))}
        </CarouselContent>

        {/* the autoplay scroll bar thingy */}
        <div className="flex flex-col md:flex-row justify-end items-center gap-4 mt-4 pr-0 md:pr-4">
          <div className="flex items-center gap-4">
            <button
              onClick={scrollPrev}
              className="p-2 rounded-full bg-primary hover:bg-primary-hover text-white"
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
              className="p-2 rounded-full bg-primary hover:bg-primary-hover text-white"
              aria-label="Next slide"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={toggleAutoplay}
            className="w-24 p-2 rounded-full hover:bg-gray-100 font-montserrat border-2 border-gray-300"
            aria-label={isPlaying ? "Pause autoplay" : "Play autoplay"}
          >
            {isPlaying ? (
              <div className="flex items-center gap-2">
                <Pause className="w-5 h-5 text-red-700" />
                <span>Pause</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Play className="w-5 h-5 text-green-700" />
                <span>Play</span>
              </div>
            )}
          </button>
        </div>
      </Carousel>

      <OrderNowModal open={isOrderNowOpen} onOpenChange={setIsOrderNowOpen} />
    </section>
  );
};

export default HeroSection;
