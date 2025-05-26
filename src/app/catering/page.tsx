"use client";
import { FocusCards } from "@/components/ui/focus-cards";
import CateringForm from "@/components/catering-form/catering-form";
import { useWebsiteConfig } from "@/context/webconfig-context";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export default function CateringPage() {
  const { config, isLoading } = useWebsiteConfig();
  const router = useRouter();

  useEffect(() => {
    if (!isLoading && !config.isCateringEnabled) {
      router.replace("/");
    }
  }, [isLoading, config.isCateringEnabled, router]);

  const imageUrl =
    "https://res.cloudinary.com/dpi4flant/image/upload/v1747998377/restcatering_f5e5tl.png";
  const cards = [
    {
      title: "Forest Adventure",
      src: "https://images.unsplash.com/photo-1518710843675-2540dd79065c?q=80&w=3387&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      title: "Valley of life",
      src: "https://images.unsplash.com/photo-1600271772470-bd22a42787b3?q=80&w=3072&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      title: "Sala behta hi jayega",
      src: "https://images.unsplash.com/photo-1505142468610-359e7d316be0?q=80&w=3070&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      title: "Camping is for pros",
      src: "https://images.unsplash.com/photo-1486915309851-b0cc1f8a0084?q=80&w=3387&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      title: "The road not taken",
      src: "https://images.unsplash.com/photo-1507041957456-9c397ce39c97?q=80&w=3456&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
    },
    {
      title: "The First Rule",
      src: "https://assets.aceternity.com/the-first-rule.png",
    },
  ];

  if (isLoading) return null;

  return (
   <div  className="mt-10 max-w-screen-2xl mx-auto space-y-16">
    <div className="flex flex-col items-center mt-4 p-4 justify-center min-h-[60vh]">
      <div className="flex flex-col items-center p-6 rounded-lg  bg-[#F9FAFB] justify-between md:flex-row gap-6 w-full md:px-4">
        <div className="flex flex-col gap-4 max-w-[588px] w-full p-0 md:p-10">
          <div className="flex flex-col gap-2 ">
            <h1 className="font-montserrat text-4xl md:text-5xl font-bold">
              Private Dining & Catering Reservations
            </h1>
            <p className="text-gray-700 font-inter text-lg">
              Whether you're planning a celebration, corporate event, or special
              gathering, we’re here to make it unforgettable. For parties of 12
              guests or more, as well as for private dining experiences and
              catering inquiries, we invite you to fill out the form below.
            </p>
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
            alt="Private Dining & Catering"
            className="w-full h-auto object-cover rounded-lg"
          />
        </div>
      </div>

      
      <div className="w-full px-4 my-10">
        <FocusCards cards={cards} />
      </div>
      <div className="w-full px-4 my-10">
        <CateringForm />
      </div>
    </div>
   </div>
    
  );
}
