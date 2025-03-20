"use client";

import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { Menu } from "lucide-react";

interface MobileMenuSheetProps {
  onSignIn: () => void;
  onOrderNow: () => void;
  isAuthenticated: boolean;
  firstName: string;
}

const MobileMenuSheet: React.FC<MobileMenuSheetProps> = ({
  onSignIn,
  onOrderNow,
  isAuthenticated,
  firstName,
}) => {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <button className="flex md:hidden items-center gap-2 h-fit rounded-lg p-2 hover:bg-zinc-100">
          <Menu className="w-6 h-6" />
        </button>
      </SheetTrigger>
      <SheetContent side="top" className="h-64 rounded-b-lg ">
        <SheetHeader className="text-left flex flex-col gap-2 items-center justify-center h-full w-full">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          <div className="space-y-2 w-full">
            <button
              onClick={onSignIn}
              className="w-full rounded-lg py-2 border-2 border-gray-700 font-montserrat hover:bg-zinc-100 text-base font-medium"
            >
              {isAuthenticated ? `Hi, ${firstName}` : "Sign In"}
            </button>
            <button
              onClick={onOrderNow}
              className="w-full rounded-lg py-2 bg-primary text-white font-montserrat hover:bg-primary-hover text-base font-medium"
            >
              Order Now
            </button>
          </div>
        </SheetHeader>
      </SheetContent>
    </Sheet>
  );
};

export default MobileMenuSheet;
