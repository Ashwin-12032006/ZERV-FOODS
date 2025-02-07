import HeroSection from "@/components/hero-section/hero-section";
import StorySection from "../components/story-section/story-section";
import LocationSection from "../components/location-section/location-section";

export default function Home() {
  return (
    <main className="mt-10 w-[98%] mx-auto space-y-16">
      <HeroSection />
      <StorySection />
      <LocationSection />
    </main>
  );
}
