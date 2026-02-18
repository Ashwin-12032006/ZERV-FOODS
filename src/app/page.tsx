"use client";

import HeroSection from "@/components/hero-section/hero-section";
import CategorySection from "@/components/categories/category-section";
import FeaturedProducts from "@/components/featured-products/featured-products";
import TrendingToday from "@/components/trending-today/trending-today";
import MealDonationSection from "@/components/meal-donation-section/meal-donation-section";
import StorySection from "@/components/story-section/story-section";
import LocationSection from "@/components/location-section/location-section";
import BannerSection from "@/components/categories/banner-section";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <CategorySection />
      <BannerSection />
      <FeaturedProducts />
      <TrendingToday />
      <MealDonationSection />
      <StorySection />
      <LocationSection />
    </main>
  );
}
