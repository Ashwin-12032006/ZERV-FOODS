"use client";
import ProfileBreadcrumb from "@/components/profile-breadcrumb/profile-breadcrumb";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { resetStore } from "@/store/store";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { resetOrder } from "@/store/order/order.slice";

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useDispatch();
  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

  const sidebarItems = [
    { name: "Rewards", path: "/profile/rewards" },
    { name: "Order History", path: "/profile/order-history" },
    { name: "Account Details", path: "/profile/account-details" },
  ];

  const handleLogout = () => {
    setIsLogoutDialogOpen(false);

    dispatch(resetStore());
    dispatch(resetOrder());

    localStorage.removeItem("user");
    localStorage.removeItem("system");

    window.location.href = "/";
  };

  return (
    <section className="relative max-w-screen-2xl mx-auto px-2 md:px-0 py-4 md:py-8 space-y-6">
      <div className="sticky top-[80px] px-2 bg-background z-10 py-4 md:py-0">
        <ProfileBreadcrumb />
      </div>
      <div className="relative flex flex-col md:flex-row px-2">
        <aside className="sticky top-[120px] w-full md:w-1/5 min-w-[200px] border-none md:border-r border-gray-200 h-full md:min-h-[calc(100vh-10vh)] pr-4 md:pt-0 overflow-x-auto mb-10 bg-background z-10">
          <nav className="flex flex-col h-full">
            <ul className="flex flex-row md:flex-col gap-2 pb-2 md:pb-0 overflow-x-auto scrollbar scrollbar-thumb-rounded-full  scrollbar-track-rounded-full scrollbar-thumb-zinc-400 scrollbar-h-1 md:scrollbar-w-1">
              {sidebarItems.map((item) => (
                <li key={item.path}>
                  <Link
                    href={item.path}
                    className={`block p-2 rounded-lg transition-colors text-sm md:text-base text-nowrap ${
                      pathname === item.path
                        ? "bg-secondary text-white"
                        : "hover:bg-gray-200"
                    }`}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
              <button
                onClick={() => setIsLogoutDialogOpen(true)}
                className="flex items-center gap-2 p-2 rounded-lg text-red-600 hover:bg-red-100 w-full transition-colors text-sm md:text-base"
              >
                <LogOut size={18} />
                <span>Logout</span>
              </button>
            </ul>

            {/* Add Logout Button */}
          </nav>
        </aside>
        <div className="flex-1 px-0 py-10 md:py-0 md:px-10">{children}</div>
      </div>

      {/* Logout Confirmation Dialog */}
      <AlertDialog
        open={isLogoutDialogOpen}
        onOpenChange={setIsLogoutDialogOpen}
      >
        <AlertDialogContent className="sm:max-w-[500px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="font-montserrat font-semibold text-2xl">
              Confirm Logout
            </AlertDialogTitle>
            <AlertDialogDescription className="font-inter text-base pt-2">
              Are you sure you want to logout? This will end your current
              session.
            </AlertDialogDescription>
          </AlertDialogHeader>

          <div className="flex gap-3 pt-4">
            <button
              onClick={() => setIsLogoutDialogOpen(false)}
              className="flex-1 rounded-lg py-2 bg-zinc-200 text-zinc-800 font-montserrat hover:bg-zinc-300 text-base font-medium"
            >
              Cancel
            </button>
            <button
              onClick={handleLogout}
              className="flex-1 rounded-lg py-2 bg-red-600 text-white font-montserrat hover:bg-red-700 text-base font-medium"
            >
              Logout
            </button>
          </div>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
