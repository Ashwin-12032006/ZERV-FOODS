import HeroSection from "@/components/hero-section/heroSection";
import StorySection from "../components/story-section/storySection";
import LocationSection from "../components/location-section/locationSection";

export default function Home() {
  return (
    <main className="mt-10 w-[98%] mx-auto space-y-16">
      <HeroSection />
      <StorySection />
      <LocationSection />
    </main>
  );
}
