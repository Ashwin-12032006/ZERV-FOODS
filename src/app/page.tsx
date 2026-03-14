"use client";

import HeroSection from "@/components/hero-section/hero-section";
import CategorySection from "@/components/categories/category-section";
import FeaturedProducts from "@/components/featured-products/featured-products";
import TrendingToday from "@/components/trending-today/trending-today";
import ExploreMoreSection from "@/components/explore-more/explore-more-section";
import MealDonationSection from "@/components/meal-donation-section/meal-donation-section";
import StorySection from "@/components/story-section/story-section";
import LocationSection from "@/components/location-section/location-section";
import BannerSection from "@/components/categories/banner-section";
import WebAppBanner from "@/components/web-app-banner/web-app-banner";
import RewardPoints from "@/components/reward-points/reward-points";
import RestaurantReview from "@/components/restaurant-review/restaurant-review";

export default function Home() {
  return (
    <main>
      <HeroSection />
      <CategorySection />
      <BannerSection />
      <FeaturedProducts />
      <TrendingToday />
      <ExploreMoreSection />
      <MealDonationSection />
      <StorySection />
      <RewardPoints />
      <RestaurantReview />
      <WebAppBanner />
      <LocationSection />
    </main>
  );
}
