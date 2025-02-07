import React from "react";
import sampleStory from "@/assets/pngs/sample-story.png";

const StorySection = () => {
  return (
    <section className="flex justify-center max-w-screen-2xl mx-auto">
      <div className="flex flex-col md:flex-row items-center justify-center px-14 gap-8">
        <div className="max-w-[500px] rounded-lg">
          <img
            src={sampleStory.src}
            alt="hero-image"
            className="w-full h-auto object-cover rounded-lg"
          />
        </div>
        <div className="flex flex-col gap-2 p-4">
          <h3 className="text-4xl font-montserrat font-bold">Our Story</h3>
          <p className="font-inter text-base">
            Founded in 2010, Fresh & Tasty has been committed to serving the
            freshest, most nutritious meals to our community. We source our
            ingredients from local farmers and prepare everything from scratch
            daily.
          </p>
        </div>
      </div>
    </section>
  );
};

export default StorySection;
