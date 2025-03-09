"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";

interface Section2 {
  imageUrl: string;
  heading: string;
  content: string;
}

interface WebsiteConfig {
  section2: Section2;
}

interface ApiResponse {
  data: WebsiteConfig;
}

const StorySection = () => {
  const { data } = useQuery<ApiResponse>({
    queryKey: ["websiteConfig"],
    queryFn: async () => {
      const response = await fetch(
        "https://dev.ohanadashboard.com/api/ohana-menu-service/website-config"
      );
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return response.json();
    },
  });

  const storySection = data?.data?.section2;

  return (
    <section className="flex justify-center">
      <div className="flex flex-col md:flex-row items-center justify-center px-4 md:px-14 gap-8">
        <div className="max-w-[500px] rounded-lg">
          {storySection?.imageUrl ? (
            <img
              src={storySection.imageUrl}
              alt="story-image"
              className="w-full h-auto object-cover rounded-lg"
            />
          ) : (
            <div className="h-[300px] w-[400px] bg-zinc-300 rounded-lg flex items-center justify-center"></div>
          )}
        </div>
        <div className="flex flex-col gap-2 p-0 md:p-4">
          <h3 className="text-4xl font-montserrat font-bold">
            {storySection?.heading || "Our Story"}
          </h3>
          <p className="font-inter text-base">
            {storySection?.content ||
              "Founded in 2010, Fresh & Tasty has been committed to serving the freshest, most nutritious meals to our community. We source our ingredients from local farmers and prepare everything from scratch daily."}
          </p>
        </div>
      </div>
    </section>
  );
};

export default StorySection;
