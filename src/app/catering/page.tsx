"use client";
import { FocusCards } from "@/components/ui/focus-cards";
import CateringForm from "@/components/catering-form/catering-form";
import { useWebsiteConfig } from "@/context/webconfig-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { ArrowRight } from "lucide-react";

export default function CateringPage() {
  const { config, isLoading } = useWebsiteConfig();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !config.isCateringEnabled) {
      router.replace("/");
    }
  }, [isLoading, config.isCateringEnabled, router]);

  // Use config values
  const imageUrl = config?.cateringAbout?.imageUrl;
  const cards = config?.cateringGallery || [];
  const heading = config?.cateringAbout?.heading;
  const content = config?.cateringAbout?.content;
  const showCtaButton = !!config?.cateringAbout?.cateringCtaButton;
  const ctaButtonLabel = config?.cateringAbout?.cateringCtaButtonLabel;
  const ctaRedirectLink = config?.cateringAbout?.cateringRedirectLink;

  if (isLoading) return null;

  return (
    <div className="mt-10 max-w-screen-2xl mx-auto space-y-16">
      <div className="flex flex-col items-center mt-4 p-4 justify-center min-h-[60vh]">
        <div className="flex flex-col items-center p-6 rounded-lg  bg-[#F9FAFB] justify-between md:flex-row gap-6 w-full md:px-4">
          <div className="flex flex-col gap-4 max-w-[588px] w-full p-0 md:p-10">
            <div className="flex flex-col gap-2 ">
              <h1 className="font-montserrat text-4xl md:text-5xl font-bold">
                {heading}
              </h1>
              <p className="text-gray-700 font-inter text-lg">{content}</p>
              {showCtaButton && (
                <button
                  className="flex items-center border-2 border-transparent gap-2 h-fit rounded-lg px-2 md:px-4 py-1 md:py-2 bg-primary hover:bg-primary-hover text-white group font-montserrat font-medium w-fit"
                  onClick={() => {
                    if (ctaRedirectLink) {
                      window.open(
                        ctaRedirectLink,
                        "_blank",
                        "noopener,noreferrer"
                      );
                    }
                  }}
                >
                  {ctaButtonLabel}
                  <ArrowRight className="w-4 h-4 md:w-5 md:h-5 transition-transform group-hover:translate-x-1" />
                </button>
              )}
            </div>
          </div>

          <div
            className="hidden md:block w-full lg:w-[750px] h-[500px] aspect-auto rounded-lg"
            style={{
              backgroundImage: `url(${imageUrl})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              backgroundRepeat: "no-repeat",
            }}
          ></div>

          <div className="block md:hidden max-w-[750px] max-h-[500px] aspect-auto rounded-lg">
            <img
              src={imageUrl}
              alt={heading}
              className="w-full h-auto object-cover rounded-lg"
            />
          </div>
        </div>

        <div className="w-full px-4 my-10">
          <CateringForm />
        </div>
        <div className="w-full px-4 my-10">
          <FocusCards cards={cards} />
        </div>
      </div>
    </div>
  );
}
