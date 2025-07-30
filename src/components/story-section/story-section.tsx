"use client";

import React from "react";
import { useWebsiteConfig } from "@/context/webconfig-context";
import SkeletonStory from "../skeletons/skeleton-story";

const StorySection = () => {
  const { config, isLoading } = useWebsiteConfig();
  const storySections = config.storySections;

  if (isLoading) return <SkeletonStory />;
  
  // Handle both old format (single object) and new format (array)
  if (!storySections) return null;
  
  // If it's still the old format (single object), convert to array
  const sectionsArray = Array.isArray(storySections) ? storySections : [storySections];
  
  if (sectionsArray.length === 0) return null;

  return (
    <div className="space-y-16">
      {sectionsArray.map((storySection, index) => {
        // Skip sections that don't have required content
        if (!storySection?.heading || !storySection?.content) return null;
        const isEven = index % 2 === 0;
        return (
          <section key={index} className="bg-transparent px-2 md:px-6">
            <div className={`flex mx-auto w-full max-w-screen-2xl items-center gap-10 py-18 md:gap-20 md:py-[64px] xl:gap-[140px] flex-col justify-start ${isEven ? 'md:flex-row' : 'md:flex-row-reverse'}`}>
              
              {/* Desktop Image */}
              <div className="bg-transparent overflow-clip rounded-lg relative aspect-square w-full shrink-0 overflow-hidden md:max-h-[300px] md:max-w-[300px] xl:max-h-[520px] xl:max-w-[520px] hidden md:flex">
                {storySection?.imageUrl ? (
                  <img
                    src={storySection.imageUrl}
                    alt={storySection.heading}
                    loading="lazy"
                    decoding="async"
                    className="object-cover"
                    style={{
                      position: "absolute",
                      height: "100%",
                      width: "100%",
                      inset: "0px",
                      color: "transparent",
                      maxWidth: "100%"
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-zinc-300 rounded-lg flex items-center justify-center">
                    <span className="text-zinc-500">No image available</span>
                  </div>
                )}
              </div>

              {/* Content Section */}
              <div className="flex w-full flex-col gap-8">
                {/* Mobile Title */}
                <div className="flex w-full justify-center px-6 md:hidden">
                  <h2 className="text-2xl md:text-3xl lg:text-4xl font-montserrat font-semibold text-balance text-center">
                    {storySection?.heading}
                  </h2>
                </div>

                {/* Mobile Image */}
                <div className="bg-transparent overflow-clip rounded-lg relative aspect-square w-full shrink-0 overflow-hidden md:max-h-[300px] md:max-w-[300px] xl:max-h-[520px] xl:max-w-[520px] md:hidden">
                  {storySection?.imageUrl ? (
                    <img
                      src={storySection.imageUrl}
                      alt={storySection.heading}
                      loading="lazy"
                      decoding="async"
                      className="object-cover"
                      style={{
                        position: "absolute",
                        height: "100%",
                        width: "100%",
                        inset: "0px",
                        color: "transparent",
                        maxWidth: "100%"
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-zinc-300 rounded-lg flex items-center justify-center">
                      <span className="text-zinc-500">No image available</span>
                    </div>
                  )}
                </div>

                {/* Desktop Heading */}
                <div className="flex w-full justify-center px-6 md:justify-start md:px-0 hidden md:flex">
                  <h2 className="text-2xl md:text-3xl lg:text-4xl font-montserrat font-semibold text-balance text-center md:text-left">
                    {storySection?.heading}
                  </h2>
                </div>

                {/* Content */}
                <div className="flex w-full flex-col gap-8 px-6 md:px-0">
                  <div className="text-base text-gray-700 font-inter flex flex-col gap-1 whitespace-pre-wrap">
                    {storySection?.content}
                  </div>
                </div>
              </div>
            </div>
          </section>
        );
      })}
    </div>
  );
};

export default StorySection;
