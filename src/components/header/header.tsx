import React from "react";
import { ArrowRight, User } from "lucide-react";
import { sampleLogo } from "@/assets/pngs";
import { Icons } from "@/components/icons";

const Header = () => {
  return (
    <header className="sticky flex flex-col max-w-[98%] mx-auto rounded-lg justify-center items-center bg-white top-4 left-0 z-10 bg-transparent min-h-20">
      <section className="flex justify-between items-center h-full w-full py-1 px-4">
        <img src={sampleLogo.src} alt="logo" className="w-[50px] h-auto" />

        <div className="flex items-center text-sm gap-3 md:text-base text-gray-700 font-montserrat font-medium">
          <button className="flex items-center gap-2 h-fit rounded-lg px-2 md:px-4 py-1 md:py-2 border border-gray-700">
            <User />
            Sign In
          </button>
          <button className="flex items-center border-2 border-transparent gap-2 h-fit rounded-lg px-2 md:px-4 py-1 md:py-2 bg-primary text-white">
            <ArrowRight />
            Order Now
          </button>

          <button className="flex items-center gap-2">
            <Icons.cart color="#22252A" />
          </button>
        </div>
      </section>
    </header>
  );
};

export default Header;
