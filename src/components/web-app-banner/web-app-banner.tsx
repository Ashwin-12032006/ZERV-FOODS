"use client";

import React from "react";
import Image from "next/image";
const WebAppBanner = () => {
    return (
        <section className="w-full bg-black pt-10 md:pt-10 pb-0 px-[5%] overflow-hidden">
            <div className="max-w-[1892px] mx-auto flex flex-col lg:flex-row items-center lg:items-end justify-between">
                {/* Left Side: Text Content */}
                <div className="flex flex-col gap-3 md:gap-4 text-left w-full lg:w-1/2 pb-[13%] 2xl:pb-[8%] pl-[5%]">
                    <div className="flex items-center">
                        <Image
                            src={require("@/assets/pngs/Zerv_logo.png")}
                            alt="Zerv Logo"
                            width={70}
                            height={28}
                            className="h-6 md:h-8 w-auto object-contain"
                        />
                    </div>

                    <h2
                        className="text-white whitespace-nowrap"
                        style={{
                            fontFamily: 'var(--font-lexend), sans-serif',
                            fontSize: '24px',
                            fontWeight: 600,
                            lineHeight: '100%'
                        }}
                    >
                        Get the Aroma Web App now!
                    </h2>

                    <p
                        className="text-gray-400 whitespace-nowrap"
                        style={{
                            fontFamily: 'var(--font-lexend), sans-serif',
                            fontSize: '16px',
                            fontWeight: 500,
                            lineHeight: '100%'
                        }}
                    >
                        For Best Offers and Discounts Curated Specially for you
                    </p>
                </div>

                {/* Right Side: Phone Mockup */}
                <div className="relative w-full lg:w-1/2 pr-[15%] flex justify-center lg:justify-end self-end">
                    <Image
                        src={require("@/assets/svgs/mobile-img.svg")}
                        alt="Mobile Web App Preview"
                        width={240}
                        height={480}
                        className="w-[220px] md:w-[260px] h-auto object-contain"
                    />
                </div>
            </div>
        </section>
    );
};

export default WebAppBanner;
