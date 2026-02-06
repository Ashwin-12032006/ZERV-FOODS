"use client";

import React from "react";
import { Smile, Info } from "lucide-react";
import { motion } from "framer-motion";

/**
 * MealDonationSection Component
 * 
 * Compact, scannable section communicating the meal donation initiative.
 * Positioned between hero and about sections for maximum visibility.
 */
const MealDonationSection: React.FC = () => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 15 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl py-6 px-6 md:px-12 border border-emerald-100 transition-shadow duration-300 hover:shadow-md"
    >
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4">
          {/* Icon + Main Message */}
          <div className="flex items-center gap-4 flex-1">
            <motion.div
              whileHover={{ scale: 1.1, rotate: 5 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
              className="bg-white rounded-full p-3 shadow-sm flex-shrink-0"
            >
              <Smile className="w-8 h-8 text-emerald-800" />
            </motion.div>
            <div className="text-left flex-1">
              <h2 className="font-montserrat text-xl md:text-2xl font-bold text-emerald-900">
                Great Food With No Extra Charges
              </h2>
              <div className="font-inter text-sm md:text-base text-emerald-700 leading-relaxed">
                No hidden charges or extra commissions—order great food at the restaurant’s actual price.{" "}
                <span className="relative inline-block group">
                  <motion.button
                    whileTap={{ scale: 0.9 }}
                    type="button"
                    className="inline-flex items-center justify-center p-0.5 align-middle"
                    aria-label="More information"
                  >
                    <Info className="h-4 w-4 text-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer" />
                  </motion.button>
                  <div className="absolute z-50 hidden group-hover:block bg-white p-3 shadow-lg rounded-md border border-gray-200 w-64 left-0 top-6 animate-in fade-in zoom-in-95 duration-200">
                    <span className="text-sm text-gray-700 leading-relaxed block">
                      Our technology partner, Zerv, helps you order directly at restaurant prices—with no extra charges or hidden fees. Learn more at{" "}
                      <a
                        href="https://zervfoods.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-600 hover:text-emerald-700 underline font-medium"
                      >
                        zervfoods.com
                      </a>
                    </span>
                    <span className="absolute w-3 h-3 bg-white transform rotate-45 -top-1.5 left-4 border-t border-l border-gray-200"></span>
                  </div>
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.section>
  );
};

export default MealDonationSection;


