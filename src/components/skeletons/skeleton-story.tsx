import React from "react";

const SkeletonStory = () => {
  return (
    <section className="flex justify-center">
      <div className="w-full flex flex-col md:flex-row items-center justify-center px-4 md:px-14 gap-8">
        <div className="w-[500px] h-[300px] bg-gray-200 animate-pulse rounded-lg"></div>
        <div className="flex flex-col gap-4 p-0 md:p-4 w-full max-w-[500px]">
          <div className="h-10 bg-gray-200 animate-pulse rounded-md w-3/4"></div>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 animate-pulse rounded-md w-full"></div>
            <div className="h-4 bg-gray-200 animate-pulse rounded-md w-full"></div>
            <div className="h-4 bg-gray-200 animate-pulse rounded-md w-5/6"></div>
            <div className="h-4 bg-gray-200 animate-pulse rounded-md w-4/5"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default SkeletonStory;
