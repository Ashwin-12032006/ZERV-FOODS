"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import { type CarouselApi } from "@/components/ui/carousel";
import { ArrowRight, ArrowLeft, Play, Pause } from "lucide-react";
import heroImage from "@/assets/pngs/hero-image.jpg";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";

const HeroSection = () => {
  const [api, setApi] = useState<CarouselApi>();
  const [isPlaying, setIsPlaying] = useState(true);
  const progressRefs = [
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
    useRef<HTMLDivElement>(null),
  ];
  const autoplayDelay = 4000;

  useEffect(() => {
    if (!api) return;

    const updateProgress = () => {
      const currentSnap = api.selectedScrollSnap();

      progressRefs.forEach((ref, _index) => {
        if (ref.current) {
          ref.current.style.width = "0%";
          ref.current.style.transition = "none";
        }
      });

      if (progressRefs[currentSnap]?.current) {
        requestAnimationFrame(() => {
          if (progressRefs[currentSnap]?.current) {
            progressRefs[
              currentSnap
            ].current.style.transition = `width ${autoplayDelay}ms linear`;
            progressRefs[currentSnap].current.style.width = "100%";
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

  return (
    <section className="bg-white rounded-lg py-4 px-4 md:px-0">
      <Carousel
        opts={{
          watchDrag: false,
        }}
        plugins={[
          Autoplay({
            delay: autoplayDelay,
          }),
        ]}
        setApi={setApi}
      >
        <CarouselContent>
          {[1, 2, 3].map((_, index) => (
            <CarouselItem key={index}>
              <div className="flex flex-col items-center justify-center md:flex-row gap-6">
                <div className="flex flex-col gap-4 max-w-[588px] p-0 md:p-10">
                  <div className="flex flex-col gap-2 ">
                    <h1 className="font-montserrat text-4xl md:text-5xl font-bold">
                      Fresh & Healthy Food For Your Every Meal
                    </h1>
                    <p className="text-gray-700 font-inter text-lg">
                      Discover our chef-crafted meals made with premium
                      ingredients
                    </p>
                  </div>

                  <div>
                    <button className="flex items-center border-2 border-transparent gap-2 h-fit rounded-lg px-2 md:px-4 py-1 md:py-2 bg-primary text-white">
                      <ArrowRight />
                      Order Now
                    </button>
                  </div>
                </div>

                <div className="max-w-[750px] max-h-[500px] aspect-auto rounded-lg">
                  <img
                    src={heroImage.src}
                    alt="hero-image"
                    className="w-full h-auto object-cover rounded-lg"
                  />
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
              className="p-2 rounded-full bg-primary text-white"
              aria-label="Previous slide"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>

            <div className="flex justify-center gap-2">
              {[0, 1, 2].map((index) => (
                <div
                  key={index}
                  className="h-2 w-10 rounded-full bg-gray-200 overflow-hidden"
                >
                  <div
                    ref={progressRefs[index]}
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
              className="p-2 rounded-full bg-primary text-white"
              aria-label="Next slide"
            >
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>

          <button
            onClick={toggleAutoplay}
            className="p-2 rounded-full hover:bg-gray-100 font-montserrat border-2 border-gray-300"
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
    </section>
  );
};

export default HeroSection;
