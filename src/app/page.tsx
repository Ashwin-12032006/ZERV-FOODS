"use client";

import HeroSection from "@/components/hero-section/hero-section";
import CategorySection from "@/components/categories/category-section";
import FeaturedProducts from "@/components/featured-products/featured-products";
import MealDonationSection from "@/components/meal-donation-section/meal-donation-section";
import StorySection from "@/components/story-section/story-section";
import LocationSection from "@/components/location-section/location-section";

export default function Home() {
  return (
    <main className="mt-10 max-w-screen-2xl mx-auto space-y-8 md:space-y-16">
      <HeroSection />
      <CategorySection />
      <FeaturedProducts />
      <MealDonationSection />
      <StorySection />
      <LocationSection />
    </main>
  );
}
