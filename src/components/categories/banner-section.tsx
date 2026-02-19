"use client";

import React from "react";
import Image from "next/image";
import { useDispatch } from "react-redux";
import BannerImage from "@/assets/svgs/banner.svg";
import { Button } from "@/components/ui/button";
import { useWebsiteConfig } from "@/context/webconfig-context";
import { openOrderNowModal } from "@/store/slices/modal.slice";

const BannerSection = () => {
    const dispatch = useDispatch();
    const { config } = useWebsiteConfig();
    return (
        <section className="w-full bg-white px-[5%] py-6 md:py-12">
            <div className="relative w-full rounded-[2rem] overflow-hidden bg-[#88C644] h-[120px] md:h-[350px] flex items-center shadow-sm">
                {/* Background Image */}
                <Image
                    src={BannerImage}
                    alt="Banner Background"
                    fill
                    className="object-cover object-center absolute inset-0 z-0"
                    priority
                />

                {/* Green gradient for text readability on mobile - hidden on desktop */}
                <div className="absolute inset-y-0 right-0 w-[55%] bg-gradient-to-l from-[#88C644] via-[#88C644]/90 to-transparent z-[1] md:hidden" />

                {/* Content Overlay */}
                <div className="relative z-10 w-full flex justify-end pr-0 md:pr-6">
                    <div className="max-w-[38%] md:max-w-[40%] text-white space-y-0.5 md:space-y-4 -mr-2 md:mr-0">
                        <h2 className="text-base md:text-4xl 2xl:text-5xl font-bold drop-shadow-md leading-tight">
                            Have Cravings ?
                        </h2>
                        <p className="text-[9px] md:text-[20px] 2xl:text-[32px] font-inter font-normal opacity-95 leading-[1.4] md:leading-[1.5] drop-shadow-sm">
                            Order your Meals for your Daily<br />Cravings with us and enjoy your foods
                        </p>
                        <Button
                            className="text-white rounded-full px-3 md:px-8 py-0.5 md:py-3 text-[9px] md:text-base font-semibold border shadow-[0_3px_0_0_rgb(0,0,0)] mt-1 md:mt-4 transition-all duration-300 hover:scale-105 h-auto hover:opacity-90"
                            style={{
                                backgroundColor: config.theme.primary || '#009F4F',
                                borderColor: config.theme.primary || '#00B258'
                            }}
                            onClick={() => dispatch(openOrderNowModal())}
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
