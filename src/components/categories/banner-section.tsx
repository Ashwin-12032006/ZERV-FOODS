"use client";

import React from "react";
import Image from "next/image";
import BannerImage from "@/assets/svgs/banner.svg";
import { Button } from "@/components/ui/button";

const BannerSection = () => {
    return (
        <section className="w-full bg-white px-4 md:px-32 py-6 md:py-12">
            <div className="relative w-full rounded-[2rem] overflow-hidden bg-[#88C644] h-[200px] md:h-[350px] flex items-center shadow-sm">
                 {/* Background Image */}
                <Image
                    src={BannerImage}
                    alt="Banner Background"
                    fill
                    className="object-cover object-center absolute inset-0 z-0"
                    priority
                />

                {/* Content Overlay */}
                <div className="relative z-10 w-full flex justify-end pr-0 md:pr-6">
                     <div className="max-w-[45%] md:max-w-[40%] text-white space-y-0.5 md:space-y-4 -mr-4 md:mr-0">
                        <h2 className="text-lg md:text-5xl font-bold drop-shadow-md leading-tight">
                            Have Cravings ?
                        </h2>
                        <p className="text-[10px] md:text-[24px] font-inter font-normal opacity-95 leading-[1.5] drop-shadow-sm">
                            Order your Meals for your Daily<br />Cravings with us and enjoy your foods
                        </p>
                         <Button 
                            className="bg-[#009F4F] hover:bg-[#008240] text-white rounded-full px-3 md:px-8 py-1 md:py-3 text-[10px] md:text-base font-semibold border border-[#00B258] shadow-[0_3px_0_0_rgb(0,0,0)] mt-1 md:mt-4 transition-all duration-300 hover:scale-105 h-auto"
                         >
                            Order Now
                        </Button>
                     </div>
                </div>
            </div>
        </section>
    );
};

export default BannerSection;
