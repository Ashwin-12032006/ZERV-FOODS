"use client";

import React from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { useSelector, useDispatch } from "react-redux";
import { useQuery } from "@tanstack/react-query";
import { UserService } from "@/services/user.service";
import { RootState } from "@/store/store";
import { openOrderNowModal } from "@/store/slices/modal.slice";
import { useWebsiteConfig } from "@/context/webconfig-context";
import { DynamicCoin } from "./dynamic-coin";
import { MenuService } from "@/services/menu.service";

const RewardPoints = () => {
    const dispatch = useDispatch();
    const { config, isLoading } = useWebsiteConfig();
    const isAuthenticated = useSelector(
        (state: RootState) => state?.system?.user?.isAuthenticated
    );
    const customerInfo = useSelector((state: RootState) => state?.system?.customerInfo);
    const userId = useSelector((state: RootState) => state?.system?.user?.user?.userId);

    const selectedBranchId = useSelector((state: any) => state.order.selectedBranchData?.branchId);
    // Fetch products for this branch to find reward items
    const { data: productsData } = useQuery({
        queryKey: ["all-products-rewards", selectedBranchId],
        queryFn: () => selectedBranchId ? MenuService.getProductsByBranchAvailability(selectedBranchId) : null,
        enabled: !!selectedBranchId,
    });

    const rewardProducts = (productsData?.data?.items || [])
        .filter((item: any) => item.pointsToRedeem > 0)
        .sort((a: any, b: any) => a.pointsToRedeem - b.pointsToRedeem);

    // Fetch user rewards
    const { data: rewardsData } = useQuery({
        queryKey: ["userRewards", userId],
        queryFn: () => UserService.getUserRewards(userId),
        retry: false,
        enabled: !!userId && isAuthenticated,
    });

    // Fetch rewards summary by date
    const { data: rewardsByDateData } = useQuery({
        queryKey: ["rewardsByDate"],
        queryFn: () => UserService.getRewardsByDate(new Date().toISOString().split('T')[0]),
        refetchInterval: 60000,
    });

    React.useEffect(() => {

    }, [rewardsByDateData]);

    const userPoints = rewardsData?.data?.items?.[0]?.rewardPoints || 0;
    const userName = isAuthenticated
        ? `${customerInfo?.firstName || ''} ${customerInfo?.lastName || ''}`.trim() || '---'
        : '---';

    const totalUsers = rewardsByDateData?.data?.totalUsers || 10;
    const totalRewardPoints = rewardsByDateData?.data?.totalRewardPoints || 1000;

    // Find the next reward item
    const nextRewardItem = rewardProducts.find((item: any) => item.pointsToRedeem > userPoints) || rewardProducts[rewardProducts.length - 1];

    // Dynamic remaining points logic
    const rewardThreshold = nextRewardItem?.pointsToRedeem || (config as any).rewardThreshold || 2000;
    const pointsRemaining = Math.max(0, rewardThreshold - userPoints);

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
                <DynamicCoin mainColor={config.theme.primary || '#14A842'} className="w-full h-full object-contain" />
            </div>
            <div className="absolute top-[12%] right-[5%] w-[50px] md:w-[80px] lg:w-[100px] aspect-square z-20 pointer-events-none">
                <DynamicCoin mainColor={config.theme.secondary || '#b13515'} className="w-full h-full object-contain" />
            </div>
            <div className="absolute bottom-[10%] left-[5%] w-[50px] md:w-[80px] lg:w-[100px] aspect-square z-20 pointer-events-none">
                <DynamicCoin mainColor={config.theme.primary || '#14A842'} className="w-full h-full object-contain" />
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
                    Whats Waiting For you on the app ?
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
            <div className="relative z-30 w-full max-w-[420px] xl:max-w-[600px] mx-auto mt-2 flex flex-col items-center">
                {/* Reward Wallet SVG (Dynamic Version) */}
                <div className="relative w-full aspect-[4/3] max-w-[500px] xl:max-w-[700px] mx-auto">
                    {/* Wallet Base Image */}
                    <Image
                        src={require("@/assets/svgs/reward_wallet2.svg")}
                        alt="Reward Wallet"
                        fill
                        className="object-contain"
                    />

                    {/* Dynamic Overlays (Name & Points) */}
                    <div className="absolute top-[41%] xl:top-[45%] left-[17%] xl:left-[20%] flex flex-col pointer-events-none">
                        <span className="text-[9px] md:text-[11px] xl:text-[13px] text-white opacity-60 font-semibold" style={{ fontFamily: 'var(--font-lexend), sans-serif' }}>Name</span>
                        <span className="text-[17px] md:text-[20px] lg:text-[24px] font-extrabold text-white whitespace-nowrap overflow-hidden text-ellipsis max-w-[140px] md:max-w-[200px]" style={{ fontFamily: 'var(--font-lexend), sans-serif' }}>
                            {userName}
                        </span>
                    </div>

                    <div className="absolute top-[41%] xl:top-[45%] right-[17%] xl:right-[20%] flex flex-col items-end pointer-events-none text-right">
                        <span className="text-[9px] md:text-[11px] xl:text-[13px] text-white opacity-60 font-semibold" style={{ fontFamily: 'var(--font-lexend), sans-serif' }}>Reward Points</span>
                        <span className="text-[17px] md:text-[20px] lg:text-[24px] font-extrabold text-white" style={{ fontFamily: 'var(--font-lexend), sans-serif' }}>
                            {userPoints} Points
                        </span>
                    </div>
                    <div className="absolute bottom-[15%] left-[18%] right-[15%] bg-white rounded-[10px] p-1 flex items-center justify-between shadow-lg z-40">
                        <div className="flex flex-col gap-1 md:gap-1.5 flex-1 min-w-0 pl-3 xl:p-3">
                            <h4 className="text-[#000000] text-[8px] md:text-[10px] xl:text-[12px] font-semibold leading-tight" style={{ fontFamily: 'var(--font-lexend), sans-serif' }}>
                                Add Food worth {pointsRemaining} to Unlock your Free Meal
                            </h4>
                            <button
                                className="w-fit text-white px-4 py-1.5 rounded-lg md:rounded-xl text-[7px] md:text-[10px] xl:text-[12px] font-extrabold hover:opacity-90 transition-all"
                                style={{
                                    fontFamily: 'var(--font-lexend), sans-serif',
                                    backgroundColor: config.theme.primary || '#14A842'
                                }}
                                onClick={() => dispatch(openOrderNowModal())}
                            >
                                Order Now
                            </button>
                        </div>

                        {/* Progress Circle with Dish */}
                        <div className="relative shrink-0 w-[45px] h-[45px] md:w-[60px] md:h-[60px] flex items-center justify-center mr-2">
                            {/* SVG Circular Progress Bar */}
                            <svg className="absolute inset-0 w-full h-full rotate-90 pointer-events-none z-20" viewBox="0 0 100 100">
                                {/* Background Circle (Track) */}
                                <circle
                                    cx="50"
                                    cy="50"
                                    r="45"
                                    fill="transparent"
                                    stroke="#F3F4F6"
                                    strokeWidth="6"
                                />
                                {/* Progress Arc */}
                                <motion.circle
                                    cx="50"
                                    cy="50"
                                    r="45"
                                    fill="transparent"
                                    stroke={config.theme.primary || '#14A842'}
                                    strokeWidth="6"
                                    strokeDasharray="282.7" // 2 * pi * 45
                                    {...({
                                        initial: { strokeDashoffset: 282.7 },
                                        animate: {
                                            strokeDashoffset: 282.7 - (282.7 * (userPoints / (rewardThreshold || 1)))
                                        },
                                        transition: { duration: 1.5, ease: "easeInOut" }
                                    } as any)}
                                    strokeLinecap="round"
                                />
                            </svg>

                            {/* Inner Dish Image */}
                            <div className="w-[82%] h-[82%] rounded-full overflow-hidden relative z-10 border-2 border-white shadow-sm">
                                <Image
                                    src={nextRewardItem?.imageUrl || require("@/assets/pngs/reward_dish copy.png")}
                                    alt={nextRewardItem?.productName || "Dish"}
                                    fill
                                    className="object-cover"
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>


            {/* Bottom Right - Rewards Notification Card */}
            {!isLoading && (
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
                        className="relative bg-white rounded-[16px] py-2.5 px-7 flex items-center gap-3 border border-gray-100"
                        style={{ boxShadow: '0px 6px 5.7px 0px #00000040' }}
                    >
                        {/* Floating Label */}
                        <div className="absolute -top-4 right-4 bg-white border border-gray-100 rounded-lg px-2.5 py-0.5 shadow-sm">
                            <span
                                className="text-[9px] font-bold uppercase tracking-wider"
                                style={{
                                    fontFamily: 'var(--font-lexend), sans-serif',
                                    color: config.theme.primary || '#14A842'
                                }}
                            >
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
                            <p className="text-[#6B7280] font-bold text-[11px] leading-[1.3] m-0 max-w-[140px]" style={{ fontFamily: 'var(--font-lexend), sans-serif' }}>
                                {totalUsers}+ Users Earned {totalRewardPoints} <br />
                                <span className="text-gray-500 font-semibold text-[10px]">Rewards today</span>
                            </p>
                        </div>
                    </div>
                </motion.div>
            )}
        </section>

    );
};

export default RewardPoints;
