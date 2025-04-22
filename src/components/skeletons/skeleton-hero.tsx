import React from "react";

const SkeletonHero = () => {
  return (
    <section className="bg-white rounded-lg py-4 px-4 md:px-0">
      <div className="animate-pulse">
        <div className="flex flex-col items-center justify-between md:flex-row gap-6">
          <div className="flex flex-col gap-4 max-w-[588px] p-0 md:p-10">
            <div className="flex flex-col gap-2">
              <div className="h-10 bg-gray-200 rounded-full w-[300px]"></div>
              <div className="h-6 bg-gray-200 rounded-full w-[100px]"></div>
            </div>
            <div>
              <div className="h-14 bg-gray-200 rounded-lg w-40"></div>
            </div>
          </div>

          <div className="w-[750px] h-[300px] md:h-[500px] aspect-auto rounded-lg">
            <div className="w-full h-full md:h-[500px] bg-gray-200 rounded-lg"></div>
          </div>
        </div>

        <div className="flex flex-col md:flex-row justify-end items-center gap-4 mt-4 pr-0 md:pr-4">
          <div className="flex items-center gap-4">
            <div className="p-2 rounded-full bg-gray-200 w-9 h-9"></div>

            <div className="flex justify-center gap-2">
              {[1, 2, 3].map((_, index) => (
                <div
                  key={index}
                  className="h-2 w-10 rounded-full bg-gray-200"
                ></div>
              ))}
            </div>

            <div className="p-2 rounded-full bg-gray-200 w-9 h-9"></div>
          </div>

          <div className="p-2 rounded-full border-2 border-gray-200 h-10 w-24"></div>
        </div>
      </div>
    </section>
  );
};

export default SkeletonHero;
