"use client";

import React from "react";
import Image from "next/image";
import MobileImg from "@/assets/svgs/mobile-img.svg";
import ZervIcon from "@/assets/svgs/zerv-icon.svg";

const DownloadAppSection = () => {
  return (
    <section className="w-full bg-black py-12 md:py-16 px-6 md:px-20 overflow-hidden">
      <div className="max-w-[1920px] mx-auto flex flex-col md:flex-row items-center justify-between gap-10 md:gap-20">
        
        {/* Left Content */}
        <div className="flex-1 space-y-6 text-center md:text-left z-10 w-full md:w-auto">
          {/* Logo */}
          <div className="flex justify-center md:justify-start">
            <div className="relative w-24 h-8 md:w-32 md:h-10">
                 <Image src={ZervIcon} alt="Zerv" fill className="object-contain object-left" />
            </div>
          </div>

          <div className="space-y-2 md:space-y-4">
            <h2 className="text-3xl md:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Get the <span className="text-white">Aroma Web App</span> now!
            </h2>
            <p className="text-zinc-400 text-sm md:text-xl font-medium max-w-2xl mx-auto md:mx-0">
              For Best Offers and Discounts Curated Specially for you
            </p>
          </div>
        </div>

        {/* Right Content - Phone Image */}
        <div className="relative flex-shrink-0 w-full md:w-auto flex justify-center md:justify-end">
            <div className="relative w-[280px] md:w-[350px] aspect-[9/16] md:aspect-auto h-auto md:h-[500px]">
                 <Image 
                    src={MobileImg} 
                    alt="Download App Phone Mockup" 
                    width={400} 
                    height={800}
                    className="object-contain w-full h-full drop-shadow-2xl"
                 />
            </div>
        </div>

      </div>
    </section>
  );
};

export default DownloadAppSection;
