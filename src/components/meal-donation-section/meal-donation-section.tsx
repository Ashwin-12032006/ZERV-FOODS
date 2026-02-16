"use client";

import React from "react";
import { Smile, Info, QrCode, Pizza, Coffee, Store } from "lucide-react";
import { motion } from "framer-motion";

/**
 * MealDonationSection Component
 * 
 * Compact, wide banner redesign.
 * Features a 'half-mobile' mockup peeking from the bottom, inspired by Swiggy.
 */
const MealDonationSection: React.FC = () => {
  return null;
  /*
  // Using 'as any' to avoid potential environment-specific linting issues with motion components
  const MotionSection = motion.section as any;
  const MotionDiv = motion.div as any;

  return (
    <MotionSection
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className="relative z-0 overflow-hidden bg-[#121921] rounded-[2.5rem] py-8 md:py-10 px-6 md:px-16 border border-white/5 shadow-2xl"
    >
      {/* Dynamic Background Atmosphere * /}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 blur-[130px] rounded-full -mr-80 -mt-80 select-none pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-emerald-500/10 blur-[120px] rounded-full -ml-40 -mb-40 select-none pointer-events-none" />

      <div className="w-full flex flex-col lg:flex-row items-center justify-between gap-10 relative">

        {/* Left Content Column * /}
        <div className="flex-1 text-left z-10 space-y-4">
          <MotionDiv
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="flex items-center gap-2"
          >
            <div className="bg-primary/20 p-2 rounded-lg border border-primary/20 backdrop-blur-sm">
              <Store className="w-4 h-4 text-primary" />
            </div>
            <span className="text-secondary font-bold tracking-[0.2em] uppercase text-[10px]">Direct to Table</span>
          </MotionDiv>

          <div className="space-y-4">
            <MotionDiv
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
            >
              <h2 className="text-3xl md:text-5xl font-black font-montserrat text-white leading-tight tracking-tight">
                Great Food with <br />
                <span className="text-primary italic">No Extra Charges.</span>
              </h2>
            </MotionDiv>

            <MotionDiv
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.4 }}
            >
              <p className="text-zinc-400 font-inter text-sm md:text-lg max-w-xl leading-relaxed">
                No hidden charges or extra commissions—order great food at the restaurant’s actual price.
              </p>
            </MotionDiv>
          </div>

          <MotionDiv
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.5 }}
            className="flex items-center gap-4"
          >
            <div className="relative inline-block group">
              <motion.button
                whileTap={{ scale: 0.95 }}
                type="button"
                className="flex items-center gap-2 text-xs text-zinc-400 hover:text-white transition-colors cursor-pointer bg-white/5 px-5 py-3 rounded-xl border border-white/10 backdrop-blur-md"
              >
                <Info className="h-4 w-4" />
                <span>How it works</span>
              </motion.button>

              <div className="absolute z-50 hidden group-hover:block bg-[#1a222c] p-4 shadow-3xl rounded-2xl border border-white/10 w-64 left-0 bottom-full mb-4 animate-in fade-in slide-in-from-bottom-2 duration-300">
                {/* Invisible bridge to allow mouse movement into tooltip * /}
                <div className="absolute -bottom-4 left-0 w-full h-4 bg-transparent" />
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Our technology partner, <a href="https://zervfoods.com" target="_blank" rel="noopener noreferrer" className="text-primary font-bold hover:underline">Zerv</a>,
                  enables restaurants to offer direct billing—skip third-party commissions.
                </p>
                <div className="absolute w-3 h-3 bg-[#1a222c] rotate-45 -bottom-1.5 left-6 border-r border-b border-white/10" />
              </div>
            </div>
          </MotionDiv>
        </div>

        {/* Right Content Column: Half-Mobile Mockup peeking from bottom * /}
        <div className="hidden md:flex relative flex-shrink-0 w-full lg:w-auto justify-center lg:justify-center h-[180px] lg:h-full lg:min-h-[250px] overflow-visible lg:mr-10">
          {/* Orbital Floating Elements * /}
          <MotionDiv
            animate={{ y: [0, -15, 0] }}
            transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
            className="absolute -left-6 lg:-left-12 top-0 bg-white p-2.5 rounded-2xl shadow-xl z-20 flex border border-zinc-100"
          >
            <Pizza className="w-6 h-6 lg:w-8 lg:h-8 text-orange-500" />
          </MotionDiv>

          <MotionDiv
            animate={{ y: [0, 15, 0] }}
            transition={{ repeat: Infinity, duration: 5, ease: "easeInOut", delay: 1 }}
            className="absolute -right-4 top-1/4 bg-white p-2.5 rounded-2xl shadow-xl z-20 flex border border-zinc-100"
          >
            <Coffee className="w-6 h-6 lg:w-8 lg:h-8 text-[#6F4E37]" />
          </MotionDiv>

          {/* Vertical Phone Frame (Highly Realistic iPhone Style) * /}
          <MotionDiv
            initial={{ y: 100, opacity: 0 }}
            whileInView={{ y: 60, opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="relative w-[300px] md:w-[330px] h-[380px] group transition-transform duration-500"
          >
            {/* Physical Buttons (Side) * /}
            <div className="absolute -left-[10px] top-24 w-[3px] h-12 bg-zinc-700/50 rounded-l-full border-l border-zinc-600/30" />
            <div className="absolute -left-[10px] top-40 w-[3px] h-10 bg-zinc-700/50 rounded-l-full border-l border-zinc-600/30" />
            <div className="absolute -right-[10px] top-32 w-[3px] h-16 bg-zinc-700/50 rounded-r-full border-r border-zinc-600/30" />

            {/* Main Phone Body * /}
            <div className="relative w-full h-full bg-[#0a0f14] rounded-t-[3.5rem] p-[7px] border-t-[8px] border-x-[8px] border-zinc-800 shadow-[0_-30px_60px_-15px_rgba(0,0,0,0.6)] overflow-hidden">
              {/* Inner Metallic Lining * /}
              <div className="absolute inset-0 border-t-[2px] border-x-[2px] border-white/5 rounded-t-[3.2rem] pointer-events-none" />

              {/* Screen Content * /}
              <div className="w-full h-full bg-white rounded-t-[2.8rem] flex flex-col items-center pt-10 px-6 text-center shadow-inner relative overflow-hidden">
                {/* Dynamic Island (Realistic) * /}
                <div className="absolute top-4 left-1/2 -translate-x-1/2 w-24 h-6 bg-black rounded-full z-40 flex items-center justify-end px-3 gap-1">
                  <div className="w-1.5 h-1.5 rounded-full bg-blue-500/20" /> {/* Sensor * /}
                  <div className="w-1.5 h-1.5 rounded-full bg-zinc-900 shadow-inner border border-zinc-800/50" /> {/* Lens * /}
                </div>

                {/* Speaker Grille (Hidden in bezel but subtle) * /}
                <div className="absolute top-[2px] left-1/2 -translate-x-1/2 w-12 h-[2px] bg-zinc-900 rounded-full z-30 opacity-50" />

                <div className="w-full aspect-square bg-gradient-to-b from-[#fafdff] to-[#f0f4f8] rounded-[2.5rem] border border-zinc-100 flex flex-col items-center justify-center p-6 mt-4 shadow-sm relative group/qr">
                  <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover/qr:opacity-100 transition-opacity rounded-[2.5rem]" />
                  <QrCode className="w-full h-full text-[#1a1c20] relative z-10" />
                </div>

                <div className="mt-8 space-y-1.5">
                  <p className="text-primary font-black text-lg lg:text-xl tracking-tight uppercase italic">Scan to Order</p>
                  <p className="text-zinc-400 text-[10px] font-bold uppercase tracking-[0.1em] flex items-center justify-center gap-1.5">
                    Fast & Direct Checkout <span className="text-lg">🚀</span>
                  </p>
                </div>

                {/* Subtle Screen Reflection * /}
                <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-white/10 to-transparent skew-x-12 pointer-events-none" />
              </div>
            </div>
          </MotionDiv>
        </div>
      </div>
    </MotionSection>
  );
  */
};

export default MealDonationSection;
