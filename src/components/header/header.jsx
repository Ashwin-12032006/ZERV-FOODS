"use client";

import React, { useState } from "react";
import { User, ShoppingBag } from "lucide-react";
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
import OrderTypeToggle from "./order-type-toggle";
import HeaderAddressInput from "./header-address-input";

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
    <header className={`max-w-full flex flex-col w-full mx-auto justify-center items-center bg-white top-0 left-0 z-[100] min-h-16 border-b border-zinc-100 ${isMenuPage ? "md:sticky" : "sticky"
      }`}>
      <AnnouncementBar onSignInClick={handleAuthClick} isAuthenticated={isAuthenticated} />
      <section className="flex items-center h-full w-full py-2 px-[5%]">
        {/* Left: Logo */}
        <Link
          href="/"
          className="hover:brightness-95 transition-all shrink-0 overflow-hidden text-primary"
        >
          {logo ? (
            <img
              src={logo}
              alt="logo"
              className="h-[35px] md:h-[40px] object-contain"
              style={{ borderRadius: config.theme.logoRadius }}
            />
          ) : (
            <div className="w-[60px] h-[40px] bg-zinc-300 rounded-md" />
          )}
        </Link>

        {/* Center: Controls (Desktop) - Moved near logo */}
        <div className="hidden md:flex items-center gap-4 ml-16">
          <OrderTypeToggle />
          <HeaderAddressInput />
        </div>

        {/* Right: Actions - Pushed to end */}
        <div className="flex items-center gap-2 md:gap-3 ml-auto">

          {/* Mobile Menu Trigger */}
          <div className="md:hidden">
            {/* MobileMenuSheet handles its own trigger button mostly */}
          </div>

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

          {/* User Profile Button - Desktop */}
          <button
            className="hidden md:flex items-center gap-2 border border-primary rounded-lg px-3 py-1.5 text-primary font-semibold hover:bg-primary/10 transition-colors text-sm"
            onClick={handleAuthClick}
          >
            <User className="w-4 h-4" />
            <span>{isAuthenticated ? `Hi, ${customerInfo?.firstName || 'User'}` : "Hi, John"}</span>
          </button>

          {/* Divider */}
          <div className="hidden md:block h-6 w-px bg-zinc-200 mx-1"></div>

          {/* Cart Button */}
          {pathname !== "/checkout" && (
            <button
              className="flex items-center gap-2 bg-primary text-white rounded-lg px-3 py-1.5 hover:bg-primary-hover transition-all relative shadow-sm hover:shadow-md text-sm"
              onClick={() => setIsCartOpen(true)}
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4" />
                {cart?.items && Object.keys(cart.items).length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center border border-white">
                    {getTotalQuantity()}
                  </span>
                )}
              </div>
              <span className="font-bold hidden md:inline">Cart</span>
            </button>
          )}
        </div>
      </section>

      {/* Mobile Controls Row (Optional) */}
      <div className="flex md:hidden w-full px-4 py-2 gap-2 justify-between border-t border-zinc-100 bg-zinc-50">
        <OrderTypeToggle />
      </div>

      {!isAuthenticated && (
        <SignInModal open={isSignInOpen} onOpenChange={setIsSignInOpen} />
      )}
      <OrderNowModal open={isOrderNowOpen} onOpenChange={setIsOrderNowOpen} />
      <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
    </header>
  );
};

export default Header;
