import React from "react";
import { Home } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";

interface CheckoutBreadcrumbProps {
  branchId?: string;
}

const CheckoutBreadcrumb: React.FC<CheckoutBreadcrumbProps> = ({
  branchId,
}) => {
  const router = useRouter();

  const handleMenuClick = (e: React.MouseEvent) => {
    e.preventDefault();
    // onOpenChange(false); could be called here if needed
    if (branchId) {
      router.push(`/menu?branchId=${branchId}`);
    } else {
      router.push("/menu");
    }
  };

  return (
    <Breadcrumb className="font-inter font-medium px-3">
      <BreadcrumbList>
        <BreadcrumbItem>
          <BreadcrumbLink href="/">
            <Home className="w-5 h-5" />
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator className="font-semibold">/</BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbLink href="/menu" onClick={handleMenuClick}>
            Menu
          </BreadcrumbLink>
        </BreadcrumbItem>
        <BreadcrumbSeparator className="font-semibold">/</BreadcrumbSeparator>
        <BreadcrumbItem>
          <BreadcrumbPage>Checkout</BreadcrumbPage>
        </BreadcrumbItem>
      </BreadcrumbList>
    </Breadcrumb>
  );
};

export default CheckoutBreadcrumb;
