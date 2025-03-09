"use client";

import React, { useState } from "react";
import Image from "next/image";
import { ArrowRight, User } from "lucide-react";
import { Icons } from "@/components/icons";
import SignInModal from "@/components/modals/auth-modals/sign-in-modal";
import OrderNowModal from "@/components/modals/order-now-modal";
import CartModal from "@/components/modals/cart-modal";
import Link from "next/link";
import MobileMenuSheet from "../modals/mobile-menu-sheet";
import { useQuery } from "@tanstack/react-query";

interface WebsiteConfig {
  theme: {
    logo: string;
    primaryColor: string;
    secondaryColor: string;
  };
}

interface ApiResponse {
  data: WebsiteConfig;
}

const Header = () => {
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isOrderNowOpen, setIsOrderNowOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const { data } = useQuery<ApiResponse>({
    queryKey: ["websiteConfig"],
    queryFn: async () => {
      const response = await fetch(
        "https://dev.ohanadashboard.com/api/ohana-menu-service/website-config"
      );
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return response.json();
    },
  });

  const logo = data?.data?.theme?.logo;

  return (
    <header className="sticky max-w-screen-2xl flex flex-col w-full mx-auto rounded-b-lg justify-center items-center bg-white top-0 left-0 z-10 min-h-20">
      <section className="flex justify-between items-center h-full w-full py-1 px-4">
        <Link href="/" className="hover:brightness-75 transition-all shrink-0">
          {logo ? (
            <img
              src={logo}
              alt="logo"
              className="w-[70px] h-[50px] object-contain"
            />
          ) : (
            <div className="w-[70px] h-[50px] bg-zinc-300 rounded-lg" />
          )}
        </Link>

        <div className="flex h-full items-center text-sm gap-1 md:gap-3 md:text-base text-gray-700 font-montserrat font-medium">
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-2">
            <button
              className="flex items-center gap-0 md:gap-2 h-fit rounded-lg px-2 md:px-4 py-1 md:py-2 border border-gray-700 hover:bg-zinc-200 transition-all"
              onClick={() => setIsSignInOpen(true)}
            >
              <User className="w-4 h-4 md:w-5 md:h-5" />
              Sign In
            </button>
            <button
              className="flex items-center border-2 border-transparent gap-0 md:gap-2 h-fit rounded-lg px-2 md:px-4 py-1 md:py-2 bg-primary hover:bg-primary-hover text-white"
              onClick={() => setIsOrderNowOpen(true)}
            >
              <ArrowRight className="w-4 h-4 md:w-5 md:h-5" />
              Order Now
            </button>
          </div>

          {/* Mobile Menu */}
          <MobileMenuSheet
            onSignIn={() => setIsSignInOpen(true)}
            onOrderNow={() => setIsOrderNowOpen(true)}
          />

          <button
            className="flex items-center gap-2 relative"
            onClick={() => setIsCartOpen(true)}
          >
            <Icons.cart color="#22252A" />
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
