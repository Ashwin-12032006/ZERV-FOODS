"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowRight, User } from "lucide-react";
import { sampleLogo } from "@/assets/pngs";
import { Icons } from "@/components/icons";
import SignInModal from "@/components/modals/auth-modals/sign-in-modal";
import OrderNowModal from "@/components/modals/order-now-modal";
import CartModal from "@/components/modals/cart-modal";
import Link from "next/link";
import { Separator } from "@/components/ui/separator";

const Header = () => {
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isOrderNowOpen, setIsOrderNowOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  return (
    <header className="sticky max-w-screen-2xl flex flex-col w-full mx-auto rounded-b-lg justify-center items-center bg-white top-0 left-0 z-10 min-h-20">
      <section className="flex justify-between items-center h-full w-full py-1 px-4">
        <Link href="/" className="hover:brightness-75 transition-all">
          <Image src={sampleLogo.src} alt="logo" width={70} height={50} />
        </Link>

        <div className="flex h-full items-center text-sm gap-1 md:gap-3 md:text-base text-gray-700 font-montserrat font-medium">
          <button
            className="flex items-center gap-0 md:gap-2 h-fit rounded-lg px-2 md:px-4 py-1 md:py-2 border border-gray-700 hover:bg-zinc-200 transition-all"
            onClick={() => setIsSignInOpen(true)}
          >
            <User className="w-4 h-4 md:w-5 md:h-5" />
            Sign In
          </button>
          <Separator className="h-8" orientation="vertical" />
          <button
            className="flex items-center border-2 border-transparent gap-0 md:gap-2 h-fit rounded-lg px-2 md:px-4 py-1 md:py-2 bg-primary hover:bg-primary-hover text-white"
            onClick={() => setIsOrderNowOpen(true)}
          >
            <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
            Order Now
          </button>

          <button
            className="flex items-center gap-2  relative"
            onClick={() => setIsCartOpen(true)}
          >
            <Icons.cart color="#22252A" />
            {/* <span className="absolute -top-1 -right-1 flex size-5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-secondary opacity-75"></span>
              <span className="relative items-center justify-center text-white text-xs inline-flex size-5 rounded-full bg-secondary">
                1
              </span>
            </span> */}
          </button>
        </div>
      </section>
      <SignInModal open={isSignInOpen} onOpenChange={setIsSignInOpen} />
      <OrderNowModal open={isOrderNowOpen} onOpenChange={setIsOrderNowOpen} />
      <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </header>
  );
};

export default Header;
