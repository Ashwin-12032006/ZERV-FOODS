"use client";

import HeroSection from "@/components/hero-section/hero-section";
import StorySection from "@/components/story-section/story-section";
import LocationSection from "@/components/location-section/location-section";

export default function Home() {
  console.log(process.env.NEXT_PUBLIC_API_BASE_URL, "HeroSection" );
  return (
    <main className="mt-10 max-w-screen-2xl mx-auto space-y-16">
      <HeroSection />
      <StorySection />
      <LocationSection />
    </main>
  );
}
