"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowRight, User } from "lucide-react";
import { sampleLogo } from "@/assets/pngs";
import { Icons } from "@/components/icons";
import SignInModal from "@/components/modals/auth-modals/sign-in-modal";
import OrderNowModal from "@/components/modals/order-now-modal";
import Link from "next/link";

const Header = () => {
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isOrderNowOpen, setIsOrderNowOpen] = useState(false);

  return (
    <header className="sticky flex flex-col max-w-screen-2xl mx-auto rounded-b-lg justify-center items-center bg-white top-0 left-0 z-10 min-h-20">
      <section className="flex justify-between items-center h-full w-full py-1 px-4">
        <Link href="/" className="hover:brightness-75 transition-all">
          <Image src={sampleLogo.src} alt="logo" width={70} height={50} />
        </Link>

        <div className="flex items-center text-sm gap-3 md:text-base text-gray-700 font-montserrat font-medium">
          <button
            className="flex items-center gap-2 h-fit rounded-lg px-2 md:px-4 py-1 md:py-2 border border-gray-700 hover:bg-zinc-200 transition-all"
            onClick={() => setIsSignInOpen(true)}
          >
            <User />
            Sign In
          </button>
          <button
            className="flex items-center border-2 border-transparent gap-2 h-fit rounded-lg px-2 md:px-4 py-1 md:py-2 bg-primary hover:bg-primary-hover text-white"
            onClick={() => setIsOrderNowOpen(true)}
          >
            <ArrowRight />
            Order Now
          </button>

          <button className="flex items-center gap-2">
            <Icons.cart color="#22252A" />
          </button>
        </div>
      </section>

      <SignInModal open={isSignInOpen} onOpenChange={setIsSignInOpen} />
      <OrderNowModal open={isOrderNowOpen} onOpenChange={setIsOrderNowOpen} />
    </header>
  );
};

export default Header;
