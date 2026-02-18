"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";

const RewardPoints = () => {
    return (
        <section className="relative w-full min-h-[300px] md:min-h-[400px] mb-10 lg:min-h-[480px] overflow-hidden flex flex-col items-center justify-start py-6 md:py-10 px-[5%] bg-[#f2fff9]">
            {/* Background Image with Bottom Fade */}
            <div className="absolute inset-0 z-0">
                <Image
                    src={require("@/assets/pngs/rewards_bg.png")}
                    alt="Background"
                    fill
                    className="object-cover opacity-100"
                    priority
                />
                {/* Bottom Fade Overlay */}
                <div
                    className="absolute inset-0 z-10"
                    style={{ background: 'linear-gradient(180deg, transparent 0%, #F5F5F5 100%)' }}
                />
            </div>

            {/* Floating Coins */}
            <div className="absolute top-[8%] left-[2%] w-[60px] md:w-[90px] lg:w-[120px] aspect-square z-10 opacity-30 blur-sm pointer-events-none">
                <Image src={require("@/assets/svgs/coin_1.svg")} alt="Coin" fill className="object-contain" />
            </div>
            <div className="absolute top-[12%] right-[5%] w-[50px] md:w-[80px] lg:w-[100px] aspect-square z-20 pointer-events-none">
                <Image src={require("@/assets/svgs/coin_1.svg")} alt="Coin" fill className="object-contain" />
            </div>
            <div className="absolute bottom-[10%] left-[5%] w-[50px] md:w-[80px] lg:w-[100px] aspect-square z-20 pointer-events-none">
                <Image src={require("@/assets/svgs/coin_1.svg")} alt="Coin" fill className="object-contain" />
            </div>

            {/* Text Content */}
            <div className="relative z-20 text-center max-w-4xl mx-auto flex flex-col items-center gap-2 mb-6 px-4">
                <h2
                    className="text-[#000000] leading-tight"
                    style={{
                        fontFamily: 'var(--font-lexend), sans-serif',
                        fontSize: 'clamp(20px, 2.5vw, 32px)',
                        fontWeight: 700
                    }}
                >
                    Whats Waiting For you on the <br className="hidden md:block" /> app ?
                </h2>
                <p
                    className="text-[#4b5563] max-w-lg mx-auto"
                    style={{
                        fontFamily: 'var(--font-lexend), sans-serif',
                        fontSize: 'clamp(12px, 1.25vw, 15px)',
                        fontWeight: 500,
                        lineHeight: '1.4'
                    }}
                >
                    Our app is packed with features that enable you to experience food delivery like never before
                </p>
            </div>

            {/* Main Center Card Stack */}
            <div className="relative z-30 w-full max-w-[420px] mx-auto mt-2 aspect-[892/742] flex items-center justify-center">
                <Image
                    src={require("@/assets/svgs/reward_wallet.svg")}
                    alt="Reward Wallet"
                    fill
                    className="object-contain drop-shadow-2xl"
                    priority
                />
            </div>


            {/* Bottom Right - Rewards Notification Card */}
            <motion.div
                className="md:absolute bottom-12 right-[8%] z-40 mt-8 md:mt-0"
                animate={{
                    y: [0, -6, 0],
                }}
                transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
                {...({} as any)}
            >
                <div
                    className="relative bg-white rounded-[16px] py-2.5 px-4 flex items-center gap-3 border border-gray-100"
                    style={{ boxShadow: '0px 6px 5.7px 0px #00000040' }}
                >
                    {/* Floating Label */}
                    <div className="absolute -top-3 right-4 bg-white border border-gray-100 rounded-lg px-2.5 py-0.5 shadow-sm">
                        <span className="text-[#14A842] text-[9px] font-bold uppercase tracking-wider" style={{ fontFamily: 'var(--font-lexend), sans-serif' }}>
                            Rewards
                        </span>
                    </div>

                    {/* Gift Icon */}
                    <div className="w-9 h-9 flex-shrink-0">
                        <Image
                            src={require("@/assets/svgs/offergift.svg")}
                            alt="Gift"
                            className="w-full h-full object-contain"
                        />
                    </div>

                    {/* Text content */}
                    <div className="flex flex-col">
                        <p className="text-[#6B7280] font-bold text-[11px] leading-[1.3] m-0" style={{ fontFamily: 'var(--font-lexend), sans-serif' }}>
                            10+ Users Earned 1000 <br /> Rewards today
                        </p>
                    </div>
                </div>
            </motion.div>

            {/* Bottom Shadow Accent */}
            <div className="absolute bottom-[-6.5%] left-1/2 -translate-x-1/2 w-[40%] h-[120px] pointer-events-none z-0">
                <Image
                    src={require("@/assets/svgs/bottom_shadow.svg")}
                    alt="Bottom Shadow"
                    fill
                    className="object-contain opacity-60"
                />
            </div>

        </section>

    );
};

export default RewardPoints;
