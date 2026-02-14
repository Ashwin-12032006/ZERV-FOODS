import React from "react";

const SkeletonOrderDetails = () => {
  return (
    <div className="relative w-full overflow-hidden animate-pulse">
      {/* Full-width Background Placeholder */}
      <div className="w-full h-[350px] md:h-[450px] bg-gray-200 flex items-center justify-center p-4" />

      {/* Centered Floating Card Placeholder */}
      <div className="absolute inset-0 flex items-center justify-center p-4">
        <div className="bg-white w-full max-w-md rounded-[2rem] shadow-xl px-6 py-6 md:px-8 flex flex-col gap-4">
          <div className="flex flex-col items-center gap-2">
            <div className="h-7 w-3/4 bg-gray-300 rounded-lg" />
            <div className="h-3.5 w-1/2 bg-gray-100 rounded-lg" />
          </div>
          <div className="flex flex-col items-center gap-3.5 pt-1">
            <div className="h-4.5 w-24 bg-gray-50 rounded-lg" />
            <div className="h-7 w-full max-w-[200px] bg-gray-100 rounded-full" />
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkeletonOrderDetails;
