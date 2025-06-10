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
      const response = await axiosInstance.get("/ohana-user-service/coupons", { params });
      return response.data;
    } catch (error) {
      console.error("Error fetching coupons:", error);
      throw error;
    }
  }
}