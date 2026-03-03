"use client";

import React, { useState, useEffect } from "react";
import { User, ShoppingBag } from "lucide-react";
import { Icons } from "@/components/icons";
import SignInModal from "@/components/modals/auth-modals/sign-in-modal";
import OrderNowModal from "@/components/modals/order-now-modal";
import CartModal from "@/components/modals/cart-modal";
import Link from "next/link";
import AnnouncementBar from "@/components/announcement-bar";
import MobileMenuSheet from "../modals/mobile-menu-sheet";
import { zervLogo } from "@/assets/pngs";
import { useWebsiteConfig } from "@/context/webconfig-context";
import { useSelector } from "react-redux";
import { useRouter, usePathname } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { UserService } from "@/services/user.service";
import OrderTypeToggle from "./order-type-toggle";
import HeaderAddressInput from "./header-address-input";

const adjustColor = (color, amount) => {
  return '#' + color.replace(/^#/, '').replace(/../g, color => ('0' + Math.min(255, Math.max(0, parseInt(color, 16) + amount)).toString(16)).substr(-2));
}

const hexToRgb = (hex) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

const mixWithWhite = (hex, percent) => {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;

  const r = Math.round(rgb.r + (255 - rgb.r) * percent);
  const g = Math.round(rgb.g + (255 - rgb.g) * percent);
  const b = Math.round(rgb.b + (255 - rgb.b) * percent);

  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

const Header = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [isSignInOpen, setIsSignInOpen] = useState(false);
  const [isOrderNowOpen, setIsOrderNowOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);

  const { config, isLoading } = useWebsiteConfig();
  const selectedTemplate = useSelector((state) => state?.system?.selectedHeroTemplate) || config.theme?.type || "Template-1";
  const isTemplate2 =
    selectedTemplate?.toLowerCase() === "template-2" ||
    config.heroSections?.[0]?.type?.toLowerCase() === "template-2";
  const [logoError, setLogoError] = useState(false);
  const logoFromConfig = isTemplate2 && !logoError
    ? (config.theme?.lightLogoUrl || config.theme?.logoUrl || config.theme?.lightLogo || config.theme?.logo)
    : (config.theme?.logoUrl || config.theme?.logo);

  const logo = !logoError && logoFromConfig ? logoFromConfig : (zervLogo?.src || zervLogo);

  // Reset error when template changes
  useEffect(() => {
    setLogoError(false);
  }, [selectedTemplate]);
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
    // Global header remains visible for all templates now
    pathname.startsWith("/profile");

  const isMenuPage = pathname === "/menu";

  const getTotalQuantity = () => {
    if (!cart?.items) return 0;

    return Object.values(cart.items).reduce((total, item) => {
      return total + (item.quantity || 0);
    }, 0);
  };

  const [isVisible, setIsVisible] = useState(true);
  const lastScrollY = React.useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const scrollThreshold = 5; // Lower threshold for better responsiveness

      // Always show at top of page (safety check)
      if (currentScrollY < 50) {
        setIsVisible(true);
        lastScrollY.current = currentScrollY;
        return;
      }

      const scrollDiff = Math.abs(currentScrollY - lastScrollY.current);
      if (scrollDiff < scrollThreshold) return;

      if (currentScrollY > lastScrollY.current) {
        setIsVisible(false);
      } else {
        setIsVisible(true);
      }

      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    const theme = config.theme;

    if (isTemplate2 && theme?.lightPrimary) {
      // Apply Template-2 colors
      root.style.setProperty("--primary", theme.lightPrimary);
      root.style.setProperty("--secondary", theme.lightSecondary || theme.secondary);
      root.style.setProperty("--primary-hover", adjustColor(theme.lightPrimary, -20));
      root.style.setProperty("--primary-light", mixWithWhite(theme.lightPrimary, 0.9));
    } else if (!isTemplate2 && theme?.primary) {
      // Apply Template-1 colors
      root.style.setProperty("--primary", theme.primary);
      root.style.setProperty("--secondary", theme.secondary);
      root.style.setProperty("--primary-hover", adjustColor(theme.primary, -20));
      root.style.setProperty("--primary-light", mixWithWhite(theme.primary, 0.9));
    }
  }, [isTemplate2, config.theme]);

  return (
    <header
      className={`max-w-full flex flex-col w-full mx-auto ${isTemplate2 ? "absolute" : "sticky"} top-0 left-0 z-[40] min-h-16 transition-transform duration-300 transform-gpu ${!isVisible ? "-translate-y-full" : "translate-y-0"} ${isTemplate2 ? "" : "border-b border-zinc-100 bg-white shadow-md"}`}
      style={isTemplate2 ? { backgroundColor: "transparent", color: "#ffffff" } : {}}
    >
      {!isTemplate2 && <AnnouncementBar onSignInClick={handleAuthClick} isAuthenticated={isAuthenticated} isTransparent={isTemplate2} />}
      <section className="flex items-center h-full w-full py-2 px-[5%]">
        {/* Left: Logo */}
        <Link
          href="/"
          className="hover:brightness-95 transition-all shrink-0 overflow-hidden text-primary"
        >
          {logo ? (
            <img
              src={typeof logo === 'string' ? logo : logo?.src}
              alt="logo"
              className="h-[35px] md:h-[40px] object-contain"
              style={{ borderRadius: config.theme.logoRadius }}
              onError={() => setLogoError(true)}
            />
          ) : (
            <div className="w-[60px] h-[40px] bg-zinc-300 rounded-md" />
          )}
        </Link>

        {/* Center: Controls (Desktop) - Moved near logo */}
        <div className="hidden md:flex items-center gap-2 lg:gap-4 md:ml-4 lg:ml-16">
          {!isTemplate2 && <OrderTypeToggle />}
          {!isTemplate2 && <HeaderAddressInput />}
        </div>

        {/* Right: Actions - Pushed to end */}
        <div className="flex items-center gap-2 md:gap-3 ml-auto">

          {/* User Profile Button - Desktop */}
          <button
            className={`hidden md:flex items-center gap-2 rounded-[10px] md:px-2 md:py-1.5 lg:px-4 lg:py-2.5 font-raleway font-semibold transition-colors md:text-sm lg:text-base leading-[100%] ${isTemplate2
              ? "border border-white text-white hover:bg-white/20"
              : "border border-primary text-primary hover:bg-primary/10"
              }`}
            onClick={handleAuthClick}
          >
            <svg width="15" height="15" viewBox="0 0 21 22" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path
                d="M1.00037 17.9375C1.00037 16.7109 1.48764 15.5345 2.355 14.6671C3.22235 13.7998 4.39874 13.3125 5.62537 13.3125H14.8754C16.102 13.3125 17.2784 13.7998 18.1457 14.6671C19.0131 15.5345 19.5004 16.7109 19.5004 17.9375C19.5004 18.5508 19.2567 19.139 18.8231 19.5727C18.3894 20.0064 17.8012 20.25 17.1879 20.25H3.31287C2.69955 20.25 2.11136 20.0064 1.67768 19.5727C1.244 19.139 1.00037 18.5508 1.00037 17.9375Z"
                stroke="currentColor"
                strokeWidth="2.5" strokeLinejoin="round" />
              <path
                d="M10.2504 8.6875C12.1661 8.6875 13.7191 7.13449 13.7191 5.21875C13.7191 3.30301 12.1661 1.75 10.2504 1.75C8.33463 1.75 6.78162 3.30301 6.78162 5.21875C6.78162 7.13449 8.33463 8.6875 10.2504 8.6875Z"
                stroke="currentColor"
                strokeWidth="2.5" />
            </svg>
            <span>{isAuthenticated ? `Hi, ${customerInfo?.firstName || 'User'}` : "Sign In"}</span>
          </button>

          {/* Divider */}
          {!isTemplate2 && (
            <div className="hidden md:block h-6 w-[2px] mx-1 bg-zinc-200"></div>
          )}

          {/* Cart Button */}
          {pathname !== "/checkout" && (
            <button
              className={`flex items-center gap-2 text-white rounded-[10px] px-2 py-1.5 lg:px-4 lg:py-2.5 transition-all relative shadow-sm hover:shadow-md md:text-sm lg:text-base font-raleway leading-[100%] ${isTemplate2 ? "bg-black hover:bg-zinc-800" : "bg-primary hover:bg-primary-hover"}`}
              onClick={() => setIsCartOpen(true)}
            >
              <div className="relative">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M20.25 3.75H3.75C3.35218 3.75 2.97064 3.90804 2.68934 4.18934C2.40804 4.47064 2.25 4.85218 2.25 5.25V18.75C2.25 19.1478 2.40804 19.5294 2.68934 19.8107C2.97064 20.092 3.35218 20.25 3.75 20.25H20.25C20.6478 20.25 21.0294 20.092 21.3107 19.8107C21.592 19.5294 21.75 19.1478 21.75 18.75V5.25C21.75 4.85218 21.592 4.47064 21.3107 4.18934C21.0294 3.90804 20.6478 3.75 20.25 3.75ZM20.25 18.75H3.75V5.25H20.25V18.75ZM16.5 8.25C16.5 9.44347 16.0259 10.5881 15.182 11.432C14.3381 12.2759 13.1935 12.75 12 12.75C10.8065 12.75 9.66193 12.2759 8.81802 11.432C7.97411 10.5881 7.5 9.44347 7.5 8.25C7.5 8.05109 7.57902 7.86032 7.71967 7.71967C7.86032 7.57902 8.05109 7.5 8.25 7.5C8.44891 7.5 8.63968 7.57902 8.78033 7.71967C8.92098 7.86032 9 8.05109 9 8.25C9 9.04565 9.31607 9.80871 9.87868 10.3713C10.4413 10.9339 11.2044 11.25 12 11.25C12.7956 11.25 13.5587 10.9339 14.1213 10.3713C14.6839 9.80871 15 9.04565 15 8.25C15 8.05109 15.079 7.86032 15.2197 7.71967C15.3603 7.57902 15.5511 7.5 15.75 7.5C15.9489 7.5 16.1397 7.57902 16.2803 7.71967C16.421 7.86032 16.5 8.05109 16.5 8.25Z" fill="currentColor" />
                </svg>
                {cart?.items && Object.keys(cart.items).length > 0 && (
                  <span className="absolute -top-2 -right-2 bg-red-600 text-white text-[10px] font-bold rounded-full h-3.5 w-3.5 flex items-center justify-center border border-white">
                    {getTotalQuantity()}
                  </span>
                )}
              </div>
              <span className="font-bold hidden lg:inline">Cart</span>
            </button>
          )}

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
        </div>
      </section>

      {/* Mobile Controls Row (Optional) */}
      <div className={`flex md:hidden w-full px-4 py-2 gap-2 justify-between border-t ${isTemplate2 ? "border-transparent" : "border-zinc-100 bg-zinc-50"}`} style={isTemplate2 ? { backgroundColor: "transparent" } : {}}>
        {!isTemplate2 && <OrderTypeToggle />}
      </div>

      {!isAuthenticated && (
        <SignInModal open={isSignInOpen} onOpenChange={setIsSignInOpen} />
      )}
      <CartModal isOpen={isCartOpen} onClose={() => setIsCartOpen(false)} />
      <OrderNowModal open={isOrderNowOpen} onOpenChange={setIsOrderNowOpen} />
    </header>
  );
};

export default Header;
