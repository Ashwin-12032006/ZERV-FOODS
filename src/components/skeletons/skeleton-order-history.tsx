import React from "react";

const SkeletonOrderHistory = () => {
  return (
    <section className="max-w-2xl mx-auto px-2 space-y-4">
      <div className="bg-gray-200 w-full h-[150px] animate-pulse rounded-lg"></div>
      <div className="bg-gray-200 w-full h-[150px] animate-pulse rounded-lg"></div>
      <div className="bg-gray-200 w-full h-[150px] animate-pulse rounded-lg"></div>
    </section>
  );
};

export default SkeletonOrderHistory;
