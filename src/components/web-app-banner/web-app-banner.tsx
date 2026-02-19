"use client";

import React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useWebsiteConfig } from "@/context/webconfig-context";
import { usePWA } from "@/hooks/use-pwa";
import { toast } from "sonner";

const WebAppBanner = () => {
    const { config } = useWebsiteConfig();
    const { isInstallable, installPWA } = usePWA();

    const handleDownloadClick = () => {
        if (isInstallable) {
            installPWA();
        } else {
            toast.info("App is already installed or your browser doesn't support installation.");
        }
    };

    return (
        <section className="w-full bg-black pt-10 md:pt-10 pb-0 px-[5%] overflow-hidden">
            <div className="max-w-[1892px] mx-auto flex flex-col lg:flex-row items-center lg:items-end justify-between">
                {/* Left Side: Text Content */}
                <div className="flex flex-col gap-3 md:gap-4 text-center lg:text-left items-center lg:items-start w-full lg:w-1/2 pb-[13%] 2xl:pb-[8%] lg:pl-[5%]">
                    <div className="flex items-center justify-center lg:justify-start w-full">
                        <Image
                            src={require("@/assets/pngs/Zerv_logo.png")}
                            alt="Zerv Logo"
                            width={70}
                            height={28}
                            className="h-6 md:h-8 w-auto object-contain"
                        />
                    </div>

                    <h2
                        className="text-white md:whitespace-nowrap"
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
                        className="text-gray-400 md:whitespace-nowrap"
                        style={{
                            fontFamily: 'var(--font-lexend), sans-serif',
                            fontSize: '16px',
                            fontWeight: 500,
                            lineHeight: '100%'
                        }}
                    >
                        For Best Offers and Discounts Curated Specially for you
                    </p>

                    <Button
                        onClick={handleDownloadClick}
                        className="text-white rounded-full px-4 py-1.5 md:px-3 md:py-3 text-[10px] md:text-[13px] font-lexend font-semibold border shadow-[0px_2px_1px_0px_#000000] mt-2 transition-all duration-300 hover:scale-105 h-auto hover:opacity-90"
                        style={{
                            backgroundColor: config.theme.primary || '#009F4F',
                            borderColor: config.theme.primary || '#00B258'
                        }}
                    >
                        Download now
                    </Button>
                </div>

                {/* Right Side: Phone Mockup */}
                <div className="relative w-full lg:w-1/2 lg:pr-[15%] pr-0 flex justify-center lg:justify-end self-end mt-4 lg:mt-0">
                    <Image
                        src={require("@/assets/svgs/mobile-img.svg")}
                        alt="Mobile Web App Preview"
                        width={240}
                        height={480}
                        className="w-[220px] md:w-[260px] h-auto object-contain block"
                    />
                </div>
            </div>
        </section>
    );
};

export default WebAppBanner;
