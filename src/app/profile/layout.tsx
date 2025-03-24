"use client";
import ProfileBreadcrumb from "@/components/profile-breadcrumb/profile-breadcrumb";
import Link from "next/link";
import { usePathname } from "next/navigation";

export default function ProfileLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  const sidebarItems = [
    { name: "Rewards", path: "/profile/rewards" },
    { name: "Order History", path: "/profile/order-history" },
    { name: "Account Details", path: "/profile/account-details" },
  ];

  return (
    <section className="max-w-screen-2xl mx-auto px-2 md:px-0 py-4 md:py-8 space-y-6">
      <div className="px-2">
        <ProfileBreadcrumb />
      </div>
      <div className="flex flex-col md:flex-row px-2">
        <aside className="w-full md:w-1/5 min-w-[200px] border-r border-gray-200 h-full  md:min-h-[calc(100vh-10vh)] pr-4 overflow-x-auto mb-10">
          <nav>
            <ul
              className="flex flex-row md:flex-col gap-2"
              style={{ scrollbarWidth: "none" }}
            >
              {sidebarItems.map((item) => (
                <li key={item.path}>
                  <Link
                    href={item.path}
                    className={`block p-2 rounded-lg transition-colors text-sm md:text-base ${
                      pathname === item.path
                        ? "bg-secondary text-white"
                        : "hover:bg-zinc-100"
                    }`}
                  >
                    {item.name}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <div className="flex-1 px-0 py-10 md:py-0 md:px-10">{children}</div>
      </div>
    </section>
  );
}
