import { axiosInstance } from "@/lib/axios";


export interface ICoupon {
  title: string;
  couponCode: string;
  branchId: string;
  discountType: string;
  discountValue: number;
  expiryDate: string;
  maxDiscountAmount: number;
  couponId: string;
  targetProductId?: string; // Single product ID for BOGO (from your backend)
  applicableItems?: string[]; // Product IDs array (for future use)
  description?: string;
  color?: string;
}

// Extended product interface with BOGO data
export interface ProductWithBOGO {
  bogoOffer?: {
    couponCode: string;
    title: string;
    discountType: string;
    discountValue: number;
  };
}

export interface ICouponData {
  items: ICoupon[];
}

export interface ICouponResponse {
  data: ICouponData;
}

export class CouponService {
  static async getAllCoupons(branchId: string, userId: string): Promise<ICouponResponse> {
    try {
      const filter = { branchId };
      const params = {
        filter: JSON.stringify(filter),
        nonPaginated: true,
        userId,
      };
      const response = await axiosInstance.get("/zerv-user-service/coupons", { params });
      return response.data;
    } catch (error) {
      console.error("Error fetching coupons:", error);
      throw error;
    }
  }

  /**
   * Helper function to check if a product has a BOGO offer
   */
  static getProductBOGOOffer(productId: string, coupons: ICoupon[]): ProductWithBOGO['bogoOffer'] | undefined {
    const bogoCoupon = coupons.find(
      (coupon) =>
        coupon.discountType === "bogo" &&
        (coupon.targetProductId === productId || // Check single targetProductId
          coupon.applicableItems?.includes(productId)) // Or check applicableItems array
    );

    if (bogoCoupon) {
      return {
        couponCode: bogoCoupon.couponCode,
        title: bogoCoupon.title,
        discountType: bogoCoupon.discountType,
        discountValue: bogoCoupon.discountValue,
      };
    }

    return undefined;
  }

  /**
   * Filter coupons by type (BOGO vs others)
   */
  static filterCouponsByType(coupons: ICoupon[]): {
    bogoCoupons: ICoupon[];
    otherCoupons: ICoupon[];
  } {
    const bogoCoupons = coupons.filter((c) => c.discountType === "bogo");
    const otherCoupons = coupons.filter((c) => c.discountType !== "bogo");
    return { bogoCoupons, otherCoupons };
  }

  /**
   * Get all products that have BOGO offers
   */
  static getBOGOProductIds(coupons: ICoupon[]): string[] {
    const bogoProductIds = new Set<string>();
    coupons
      .filter((c) => c.discountType === "bogo")
      .forEach((coupon) => {
        // Add targetProductId if it exists
        if (coupon.targetProductId) {
          bogoProductIds.add(coupon.targetProductId);
        }
        // Also add from applicableItems array if it exists
        coupon.applicableItems?.forEach((productId) => {
          bogoProductIds.add(productId);
        });
      });
    return Array.from(bogoProductIds);
  }
}