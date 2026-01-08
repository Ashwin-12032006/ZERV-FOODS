"use client";

import React, { useState } from "react";
import { ArrowRight, User, HandPlatter } from "lucide-react";
import { Icons } from "@/components/icons";
import SignInModal from "@/components/modals/auth-modals/sign-in-modal";
import OrderNowModal from "@/components/modals/order-now-modal";
import CartModal from "@/components/modals/cart-modal";
import Link from "next/link";
import AnnouncementBar from "@/components/announcement-bar";
import MobileMenuSheet from "../modals/mobile-menu-sheet";
import { useWebsiteConfig } from "@/context/webconfig-context";
import { useSelector } from "react-redux";
import { useRouter, usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { UserService } from "@/services/user.service";

const Header = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isOrderNowOpen, setIsOrderNowOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const { config, isLoading } = useWebsiteConfig();
  const logo = config.theme.logo;
  const cart = useSelector((state) => state?.order?.cart);
  const isAuthenticated = useSelector(
    (state) => state?.system?.user?.isAuthenticated
  );
  const customerInfo = useSelector((state) => state?.system?.customerInfo);
  const userId = useSelector((state) => state?.system?.user?.user?.userId);

  // Fetch user rewards
  const { data: rewardsData } = useQuery({
    queryKey: ["userRewards", userId],
    queryFn: () => UserService.getUserRewards(userId),
    retry: false,
    enabled: !!userId && isAuthenticated,
  });

  // Get the user's reward points
  const userPoints = rewardsData?.data?.items?.[0]?.rewardPoints || 0;

  const handleAuthClick = () => {
    if (isAuthenticated) {
      router.push("/profile/rewards");
    } else {
      setIsSignInOpen(true);
    }
  };

  const isCheckoutOrMenuPage =
    pathname === "/checkout" ||
    pathname === "/menu" ||
    pathname.startsWith("/profile");

  const isMenuPage = pathname === "/menu";

  const getTotalQuantity = () => {
    if (!cart?.items) return 0;

    return Object.values(cart.items).reduce((total, item) => {
      return total + (item.quantity || 0);
    }, 0);
  };

  return (
    <header className={`max-w-screen-2xl flex flex-col w-full mx-auto rounded-b-lg justify-center items-center bg-white top-0 left-0 z-10 min-h-20 ${
      isMenuPage ? "md:sticky" : "sticky"
    }`}>
      <AnnouncementBar onSignInClick={handleAuthClick} isAuthenticated={isAuthenticated} />
      <section className="flex justify-between items-center h-full w-full py-1 px-4">
        <div className="flex flex-row space-x-8 justify-center">
          <Link
            href="/"
            className="hover:brightness-75 transition-all shrink-0 rounded-md overflow-hidden"
          >
            {logo ? (
              <img
                src={logo}
                alt="logo"
                className="w-[50px] h-[50px] object-contain rounded-md ml-5"
              />
            ) : (
              <div className="w-[70px] h-[50px] bg-zinc-300" />
            )}
          </Link>
          <div className="hidden md:flex flex-row items-center gap-2 font-montserrat font-medium text-gray-700 text-sm md:text-base">
            <button
              className={`flex items-center gap-0 md:gap-2 h-fit text-bold rounded-lg px-2 md:px-4 py-1 md:py-2 border border-transparent transition-all ${
                pathname === "/" ? "bg-neutral-100" : "hover:bg-zinc-100"
              }`}
              onClick={() => router.push("/")}
            >
              Home
            </button>

            {config.isCateringEnabled && (
              <button
                className={`flex items-center gap-0 md:gap-2 h-fit text-bold rounded-lg px-2 md:px-4 py-1 md:py-2 border border-transparent transition-all ${
                  pathname === "/catering"
                    ? "bg-neutral-100"
                    : "hover:bg-zinc-100"
                }`}
                onClick={() => router.push("/catering")}
              >
                Catering
              </button>
            )}
          </div>
        </div>

        <div className="flex h-full items-center text-sm gap-1 md:gap-3 md:text-base text-gray-700 font-montserrat font-medium">
          {/* Desktop Menu */}
          <div className="hidden md:flex items-center gap-2">
            <button
              className="flex items-center gap-0 md:gap-2 h-fit rounded-lg px-2 md:px-4 py-1 md:py-2 border border-gray-700 hover:bg-zinc-200 transition-all"
              onClick={handleAuthClick}
            >
              <User className="w-4 h-4 md:w-5 md:h-5" />
              {isAuthenticated ? (
                <span className="flex items-center gap-1">
                  <span>Hi, {customerInfo?.firstName}</span>
                  {userPoints > 0 && (
                    <>
                      <span className="text-gray-400">|</span>
                      <span className="text-primary font-semibold">
                        {Math.round(userPoints)} pts
                      </span>
                    </>
                  )}
                </span>
              ) : (
                "Sign In"
              )}
            </button>

            {!isCheckoutOrMenuPage && (
              <button
                className="flex items-center border-2 border-transparent gap-0 md:gap-1 h-fit rounded-lg px-2 md:px-4 py-1 md:py-2 bg-primary hover:bg-primary-hover text-white group"
                onClick={() => setIsOrderNowOpen(true)}
              >
                Order Now
                <ArrowRight className="w-4 h-4 md:w-5 md:h-5 transition-transform group-hover:translate-x-1" />
              </button>
            )}
          </div>

          {/* Mobile Points Display */}
          {isAuthenticated && userPoints > 0 && (
            <button
              onClick={handleAuthClick}
              className="flex md:hidden items-center gap-1 px-3 py-1.5 rounded-lg border border-primary bg-primary-light hover:bg-primary/10 transition-all"
            >
              <Icons.reward className="w-4 h-4 text-primary" />
              <span className="text-primary font-bold text-sm">
                {Math.round(userPoints)} pts
              </span>
            </button>
          )}

          {/* Mobile Menu */}
          <MobileMenuSheet
            onSignIn={handleAuthClick}
            onOrderNow={() => setIsOrderNowOpen(true)}
            isAuthenticated={isAuthenticated}
            firstName={customerInfo?.firstName}
            userPoints={userPoints}
            hideOrderNow={isCheckoutOrMenuPage}
            onHome={() => router.push("/")}
            onCatering={
              config.isCateringEnabled
                ? () => router.push("/catering")
                : undefined
            }
          />

          {pathname !== "/checkout" && (
            <button
              className="flex items-center gap-2 relative hover:opacity-60"
              onClick={() => setIsCartOpen(true)}
            >
              <Icons.cart color="#22252A" />

              {cart?.items && Object.keys(cart.items).length > 0 && (
                <>
                  <div className="absolute -top-2 -right-2">
                    <span className=" bg-red-600 border-2 border-[#22252A] text-white text-xs font-bold rounded-full h-5 w-5 flex items-center justify-center font-montserrat">
                      {getTotalQuantity()}
                    </span>
                  </div>
                </>
              )}
            </button>
          )}
        </div>
      </section>
      {!isAuthenticated && (
        <SignInModal open={isSignInOpen} onOpenChange={setIsSignInOpen} />
      )}
      <OrderNowModal open={isOrderNowOpen} onOpenChange={setIsOrderNowOpen} />
      <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </header>
  );
};

export default Header;
