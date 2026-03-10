"use client";

import React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { useWebsiteConfig } from "@/context/webconfig-context";
import { usePWA } from "@/hooks/use-pwa";
import { motion } from "motion/react";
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

                {/* Right Side: Phone Mockup with floating background elements */}
                <div className="relative w-full lg:w-1/2 lg:pr-[10%] pr-0 flex justify-center lg:justify-end self-end mt-12 lg:mt-0 mb-8 lg:mb-0">
                    <div className="relative w-fit">
                        {/* banner-bg-1 (Bottom Left) */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.1, ease: "easeOut" }}
                            className="absolute -left-24 lg:-left-32 bottom-4 z-10"
                        >
                            <Image
                                src={require("@/assets/pngs/banner-bg-1.png")}
                                alt="Background Element 1"
                                width={140}
                                height={140}
                                className="w-[130px] md:w-[170px] h-auto object-contain -rotate-12"
                            />
                        </motion.div>
                        {/* banner-bg-2 (Top Left) */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
                            className="absolute -left-20 lg:-left-32 top-10 z-10"
                        >
                            <Image
                                src={require("@/assets/pngs/banner-bg-2.png")}
                                alt="Background Element 2"
                                width={135}
                                height={135}
                                className="w-[120px] md:w-[155px] h-auto object-contain -rotate-[12deg]"
                            />
                        </motion.div>
                        {/* banner-bg-3 (Top Right) */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
                            className="absolute -right-16 lg:-right-24 top-6 z-10"
                        >
                            <Image
                                src={require("@/assets/pngs/banner-bg-5.png")}
                                alt="Background Element 3"
                                width={120}
                                height={120}
                                className="w-[100px] md:w-[130px] h-auto object-contain rotate-[25deg]"
                            />
                        </motion.div>
                        {/* banner-bg-4 (Bottom Right) */}
                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.8, delay: 0.4, ease: "easeOut" }}
                            className="absolute -right-14 lg:-right-24 bottom-4 z-15"
                        >
                            <Image
                                src={require("@/assets/pngs/banner-bg-4.png")}
                                alt="Background Element 4"
                                width={145}
                                height={145}
                                className="w-[110px] md:w-[145px] h-auto object-contain rotate-12"
                            />
                        </motion.div>

                        {/* Main Phone Phone Preview */}
                        <Image
                            src={require("@/assets/svgs/mobile-img.svg")}
                            alt="Mobile Web App Preview"
                            width={240}
                            height={480}
                            className="w-[220px] md:w-[260px] h-auto object-contain block relative z-20"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default WebAppBanner;
