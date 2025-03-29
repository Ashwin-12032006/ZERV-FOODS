import React from "react";

const SkeletonOrderDetails = () => {
  return (
    <div className="bg-white p-4 rounded-lg animate-pulse">
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 md:gap-0">
        <div className="flex flex-col gap-4 w-full md:w-fit">
          <div className="space-y-2">
            <div className="h-8 w-48 bg-gray-200 rounded"></div>
            <div className="h-6 w-36 bg-gray-200 rounded"></div>
          </div>
          <div className="space-y-2">
            <div className="h-5 w-64 bg-gray-200 rounded"></div>
            <div className="h-5 w-32 bg-gray-200 rounded"></div>
          </div>
          <div className="space-y-3">
            <div className="h-5 w-40 bg-gray-200 rounded"></div>
            <div className="h-5 w-24 bg-gray-200 rounded"></div>
            <div className="h-10 w-48 bg-gray-200 rounded"></div>
          </div>
        </div>
        <div className="aspect-video w-full md:w-[658px] bg-gray-200 rounded-lg"></div>
      </div>
    </div>
  );
};

export default SkeletonOrderDetails;
