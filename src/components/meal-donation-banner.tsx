import React from "react";
import { Heart, Info } from "lucide-react";

/**
 * MealDonationBanner Component
 * 
 * Displays a subtle message about meal donations to Second Harvest.
 * Designed with Apple-style minimalism - clean, subtle, yet visible.
 */
const MealDonationBanner: React.FC = () => {
  return (
    <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-100 rounded-lg p-3 flex items-center gap-2.5">
      <div className="flex-shrink-0">
        <Heart className="w-4 h-4 text-emerald-600 fill-emerald-600" />
      </div>
      <p className="text-sm text-emerald-900 font-inter leading-snug flex-1">
        Every meal ordered on our platform results in a meal donation to combat food insecurity in your local community.
      </p>
      <div className="relative inline-block flex-shrink-0 group">
        <button
          type="button"
          className="inline-flex items-center justify-center p-0.5"
          aria-label="More information"
        >
          <Info className="h-4 w-4 text-emerald-600 hover:text-emerald-700 transition-colors cursor-pointer" />
        </button>
        <div className="absolute z-50 hidden group-hover:block bg-white p-3 shadow-lg rounded-md border border-gray-200 w-64 -right-2 top-6">
          <p className="text-sm text-gray-700 leading-relaxed">
            Our technology partner, Ohana, makes a donation for every order placed directly on our website. Learn more at{" "}
            <a
              href="https://pickohana.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-emerald-600 hover:text-emerald-700 underline font-medium"
            >
              pickohana.com
            </a>
          </p>
          <div className="absolute w-3 h-3 bg-white transform rotate-45 -top-1.5 right-4 border-t border-l border-gray-200"></div>
        </div>
      </div>
    </div>
  );
};

export default MealDonationBanner;

