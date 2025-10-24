"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { Menu } from "lucide-react";
import { useState } from "react";

interface MobileMenuSheetProps {
  onSignIn: () => void;
  onOrderNow: () => void;
  isAuthenticated: boolean;
  firstName: string;
  userPoints?: number;
  hideOrderNow?: boolean;
  onHome?: () => void;
  onCatering?: (() => void) | undefined;
}

const MobileMenuSheet: React.FC<MobileMenuSheetProps> = ({
  onSignIn,
  onOrderNow,
  isAuthenticated,
  firstName,
  userPoints = 0,
  hideOrderNow = false,
  onHome,
  onCatering,
}) => {
  const [open, setOpen] = useState(false);

  const handleSignInClick = () => {
    setOpen(false);
    onSignIn();
  };

  const handleOrderNowClick = () => {
    setOpen(false);
    onOrderNow();
  };

  const handleHomeClick = () => {
    setOpen(false);
    onHome && onHome();
  };

  const handleCateringClick = () => {
    setOpen(false);
    onCatering && onCatering();
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <button className="flex md:hidden items-center gap-2 h-fit rounded-lg p-2 hover:bg-zinc-100">
          <Menu className="w-6 h-6" />
        </button>
      </SheetTrigger>
      <SheetContent side="top" className="max-h-64 rounded-b-lg ">
        <SheetHeader className="text-left flex flex-col gap-2 items-center justify-center h-full w-full">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          <div className="space-y-2 w-full">
            {onHome && (
              <button
                onClick={handleHomeClick}
                className="w-full rounded-lg py-2 border-2 border-gray-700 font-montserrat hover:bg-zinc-100 text-base font-medium"
              >
                Home
              </button>
            )}
            {onCatering && (
              <button
                onClick={handleCateringClick}
                className="w-full rounded-lg py-2 border-2 border-gray-700 font-montserrat hover:bg-zinc-100 text-base font-medium"
              >
                Catering
              </button>
            )}
            <button
              onClick={handleSignInClick}
              className="w-full rounded-lg py-2 border-2 border-gray-700 font-montserrat hover:bg-zinc-100 text-base font-medium"
            >
              {isAuthenticated ? (
                <span className="flex items-center justify-center gap-1">
                  <span>Hi, {firstName}</span>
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
            {!hideOrderNow && (
              <button
                onClick={handleOrderNowClick}
                className="w-full rounded-lg py-2 bg-primary text-white font-montserrat hover:bg-primary-hover text-base font-medium"
              >
                Order Now
              </button>
            )}
          </div>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenuSheet;
