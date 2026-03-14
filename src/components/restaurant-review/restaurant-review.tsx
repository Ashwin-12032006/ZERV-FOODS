"use client";

import React from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import {
    reviewsBg1,
    reviewsBg2,
    reviewsBg3,
    reviewsSmall1,
    reviewsSmall2,
    reviewsLoopyBg,
} from "@/assets/pngs";
import { useTheme } from "@/context/webconfig-context";

const reviews = [
    {
        text: "The flavors are absolutely incredible. I've never had better dim sum delivered to my doorstep!",
        author: "Sarah Jenkins",
        role: "Food Blogger",
    },
    {
        text: "Best pizza in the city. The crust is perfect, and the delivery is always on time and fresh.",
        author: "Michael Ross",
        role: "Regular Customer",
    },
    {
        text: "Their burgers are a game changer. Super juicy and high-quality ingredients. Definitely my go-to!",
        author: "James Lewis",
        role: "Tech Lead",
    },
];

const RestaurantReview = () => {
    const { colors } = useTheme();
    const [index, setIndex] = React.useState(0);

    React.useEffect(() => {
        const timer = setInterval(() => {
            setIndex((prev) => (prev + 1) % reviews.length);
        }, 5000);
        return () => clearInterval(timer);
    }, []);

    const primaryColor = colors.primary || "#EF4F5F";

    return (
        <section className="relative w-full min-h-[750px] overflow-hidden bg-white py-32 flex flex-col items-center justify-center select-none">
            {/* ── Dynamic Pink Loopy Background (now using Primary Color as Mask) ── */}
            <div className="hidden md:block absolute inset-0 z-0 pointer-events-none opacity-40">
                <div
                    className="w-full h-full"
                    style={{
                        backgroundColor: primaryColor,
                        WebkitMaskImage: `url(${reviewsLoopyBg.src})`,
                        maskImage: `url(${reviewsLoopyBg.src})`,
                        WebkitMaskPosition: "center",
                        maskPosition: "center",
                        WebkitMaskSize: "80%",
                        maskSize: "80%",
                        WebkitMaskRepeat: "no-repeat",
                        maskRepeat: "no-repeat",
                    }}
                />
            </div>

            {/* ── Main Content (Customer Reviews) ── */}
            <div className="relative z-20 container mx-auto px-6 text-center max-w-3xl">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={index}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -20 }}
                        transition={{ duration: 0.6, ease: "easeInOut" }}
                        className="flex flex-col items-center"
                    >
                        <h2
                            className="font-bold text-base tracking-widest uppercase mb-6"
                            style={{ color: primaryColor }}
                        >
                            Customer Reviews
                        </h2>
                        <h1
                            className="font-extrabold text-[#1F2937] leading-[1.2] tracking-tight mb-10 italic"
                            style={{ fontSize: "clamp(28px, 3.2vw, 44px)" }}
                        >
                            &ldquo;{reviews[index].text}&rdquo;
                        </h1>
                        <div className="flex flex-col items-center">
                            <div className="w-10 h-[2px] mb-4" style={{ backgroundColor: primaryColor }} />
                            <h3 className="text-lg font-bold text-[#1F2937]">{reviews[index].author}</h3>
                            <p className="text-[#666] font-medium text-sm opacity-70 mt-1">{reviews[index].role}</p>
                        </div>
                    </motion.div>
                </AnimatePresence>

                {/* Progress Dots */}
                <div className="flex justify-center space-x-3 mt-12">
                    {reviews.map((_, i) => (
                        <button
                            key={i}
                            onClick={() => setIndex(i)}
                            className="h-2 rounded-full transition-all duration-300"
                            style={{
                                width: i === index ? "32px" : "8px",
                                backgroundColor: i === index ? primaryColor : "#E5E7EB",
                            }}
                        />
                    ))}
                </div>
            </div>

            {/* ── Floating Food Elements ── */}

            {/* Burger - Middle Left */}
            <motion.div
                className="hidden md:block absolute left-[6%] top-[35%] z-10 w-[160px] md:w-[240px] lg:w-[300px]"
                initial={{ x: -200, opacity: 0, rotate: -10 }}
                whileInView={{ x: 0, opacity: 1, rotate: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 1.2, ease: "easeOut" }}
                {...({} as any)}
            >
                <Image src={reviewsBg1} alt="Burger" className="w-full h-auto drop-shadow-xl" />
            </motion.div>

            {/* Dim Sum - Top Right */}
            <motion.div
                className="absolute right-[12%] top-[8%] z-10 w-[140px] md:w-[220px] lg:w-[260px]"
                initial={{ x: 200, opacity: 0, rotate: 15 }}
                whileInView={{ x: 0, opacity: 1, rotate: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 1.4, ease: "easeOut", delay: 0.1 }}
                {...({} as any)}
            >
                <Image src={reviewsBg2} alt="Dim Sum" className="w-full h-auto drop-shadow-xl" />
            </motion.div>

            {/* Pizza Slice - Bottom Right */}
            <motion.div
                className="absolute right-[12%] bottom-[12%] z-10 w-[160px] md:w-[240px] lg:w-[300px]"
                initial={{ x: 250, opacity: 0, rotate: 20 }}
                whileInView={{ x: 0, opacity: 1, rotate: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 1.6, ease: "easeOut", delay: 0.2 }}
                {...({} as any)}
            >
                <Image src={reviewsBg3} alt="Pizza" className="w-full h-auto drop-shadow-xl" />
            </motion.div>

            {/* ── Garnishes positioned exactly as reference ── */}

            {/* Tomato Slice - Top Center (just above heading) */}
            <motion.div
                className="absolute left-[34%] top-[14%] z-10 w-8 md:w-11"
                initial={{ y: -50, opacity: 0, scale: 0.5 }}
                whileInView={{ y: 0, opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8, delay: 0.5 }}
                {...({} as any)}
            >
                <Image src={reviewsSmall1} alt="Tomato" className="w-full h-auto" />
            </motion.div>

            {/* Mint Leaf - Top Left Area */}
            <motion.div
                className="absolute left-[28%] top-[10%] z-10 w-9 md:w-12 rotate-[-15deg]"
                initial={{ x: -100, opacity: 0, rotate: -45 }}
                whileInView={{ x: 0, opacity: 1, rotate: -15 }}
                viewport={{ once: true }}
                transition={{ duration: 1, delay: 0.4 }}
                {...({} as any)}
            >
                <Image src={reviewsSmall2} alt="Leaf" className="w-full h-auto" />
            </motion.div>

            {/* Mint Leaf - Right side near Dim Sum */}
            <motion.div
                className="absolute right-[8%] top-[25%] z-10 w-8 md:w-10 rotate-[45deg]"
                initial={{ x: 100, opacity: 0, rotate: 90 }}
                whileInView={{ x: 0, opacity: 1, rotate: 45 }}
                viewport={{ once: true }}
                transition={{ duration: 1.1, delay: 0.6 }}
                {...({} as any)}
            >
                <Image src={reviewsSmall2} alt="Leaf" className="w-full h-auto" />
            </motion.div>

            {/* Tomato Slice - Bottom Left Area */}
            <motion.div
                className="absolute left-[12%] bottom-[18%] z-10 w-9 md:w-13 rotate-12"
                initial={{ y: 100, opacity: 0, rotate: -30 }}
                whileInView={{ y: 0, opacity: 1, rotate: 12 }}
                viewport={{ once: true }}
                transition={{ duration: 1.2, delay: 0.3 }}
                {...({} as any)}
            >
                <Image src={reviewsSmall1} alt="Tomato" className="w-full h-auto" />
            </motion.div>
        </section>
    );
};

export default RestaurantReview;
