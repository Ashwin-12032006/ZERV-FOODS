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
            <div className="relative w-full rounded-[2rem] overflow-hidden bg-[#88C644] aspect-[2.5/1] md:aspect-[3.85/1] min-h-[140px] flex items-center shadow-sm">
                {/* Background Image */}
                <Image
                    src={BannerImage}
                    alt="Banner Background"
                    fill
                    className="object-cover object-center absolute inset-0 z-0"
                    priority
                />

                {/* Green gradient for text readability on mobile - hidden on desktop */}
                <div className="absolute inset-y-0 right-0 w-[45%] bg-gradient-to-l from-[#88C644]/70 via-[#88C644]/40 to-transparent z-[1] md:hidden" />

                {/* Content Overlay */}
                <div className="relative z-10 w-full flex justify-end pr-2 md:pr-6 lg:pr-10 xl:pr-14">
                    <div className="max-w-[50%] md:max-w-[42%] lg:max-w-[38%] text-white flex flex-col items-start text-left space-y-1 md:space-y-2 lg:space-y-3 -mr-2 md:mr-0">
                        <h2
                            className="text-[16px] md:text-[28px] lg:text-[36px] xl:text-[42px] 2xl:text-[50px] font-lexend font-bold leading-[127%]"
                            style={{ filter: 'drop-shadow(0px 8.41px 8.63px #4C4C4CA6)' }}
                        >
                            Have Cravings ?
                        </h2>
                        <p className="text-[9px] md:text-[13px] lg:text-[16px] xl:text-[20px] 2xl:text-[22px] font-inter font-normal text-white opacity-95 leading-[150%] drop-shadow-sm">
                            Order your Meals for your Daily <br /> Cravings with us and enjoy your foods
                        </p>
                        <Button
                            className="text-white rounded-full px-2 py-0.5 md:px-4 md:py-1.5 lg:px-5 lg:py-2 text-[8px] sm:text-[9px] md:text-[11px] lg:text-xs font-semibold border shadow-[0px_2px_1px_0px_#000000] mt-1.5 md:mt-2 transition-all duration-300 hover:scale-105 h-auto hover:opacity-90"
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
