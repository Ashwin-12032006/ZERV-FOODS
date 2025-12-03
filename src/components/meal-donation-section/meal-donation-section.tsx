"use client";

import React from "react";
import { Heart, Info } from "lucide-react";

/**
 * MealDonationSection Component
 * 
 * Compact, scannable section communicating the meal donation initiative.
 * Positioned between hero and about sections for maximum visibility.
 */
const MealDonationSection: React.FC = () => {
  return (
    <section className="bg-gradient-to-r from-emerald-50 to-teal-50 rounded-xl py-6 px-6 md:px-12 border border-emerald-100">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center gap-4">
          {/* Icon + Main Message */}
          <div className="flex items-center gap-4 flex-1">
            <div className="bg-white rounded-full p-3 shadow-sm flex-shrink-0">
              <Heart className="w-6 h-6 text-emerald-600 fill-emerald-600" />
            </div>
            <div className="text-left flex-1">
              <h2 className="font-montserrat text-xl md:text-2xl font-bold text-emerald-900">
                1 Order = 1 Meal Donated
              </h2>
              <div className="font-inter text-sm md:text-base text-emerald-700 leading-relaxed">
                Every meal ordered on our platform results in a meal donation to combat food insecurity in your local community.{" "}
                <span className="relative inline-block group">
                  <button
                    type="button"
                    className="inline-flex items-center justify-center p-0.5 align-middle"
                    aria-label="More information"
                  >
                    <Info className="h-4 w-4 text-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer" />
                  </button>
                  <div className="absolute z-50 hidden group-hover:block bg-white p-3 shadow-lg rounded-md border border-gray-200 w-64 left-0 top-6">
                    <span className="text-sm text-gray-700 leading-relaxed block">
                      Our technology partner, Ohana, makes a donation for every order placed directly on our website. Learn more at{" "}
                      <a
                        href="https://pickohana.com"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-emerald-600 hover:text-emerald-700 underline font-medium"
                      >
                        pickohana.com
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
    </section>
  );
};

export default MealDonationSection;


