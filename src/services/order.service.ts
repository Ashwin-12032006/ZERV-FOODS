import { axiosInstance } from "@/lib/axios";
import axios from "axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export interface IModifierOption {
  modifierOptionId: string;
  modifierOptionName: string;
  modifierOptionPrice: number;
}

export interface IModifierGroup {
  modifierGroupId: string;
  modifierGroupName: string;
  modifierOptions: IModifierOption[];
}

export interface IOrder {
  orderId: string;
  orderStatus: string;
  orderDate: string;
  orderDateTime?: string;
  items: Array<{
    productId: string;
    productName: string;
    description: string;
    price: number;
    pointsToAdd: number;
    totalPointsToBeAdded: number;
    pointsToRedeem: number;
    imageUrl: string;
    quantity: number;
    modifierGroups: IModifierGroup[];
  }>;
  userId: string;
  branchId: string;
  address: any;
  subtotal: number;
  taxes: number;
  total: number;
  pointsToAdd: number;
  pointsToRedeem: number;
}

export interface IOrderResponse {
  data: {
    totalItems: number;
    totalPages: number;
    skip: number;
    limit: number;
    items: IOrder[];
  };
}

export class OrderService {
  static async getOrders({
    skip = 0,
    limit = 10,
    userId,
  }: {
    skip?: number;
    limit?: number;
    userId?: string;
  } = {}): Promise<IOrderResponse> {
    try {
      const filterParam = userId
        ? `&filter=${encodeURIComponent(JSON.stringify({ userId }))}`
        : "";
      const response = await axios.get(
        `${BASE_URL}/zerv-user-service/orders/user/history?skip=${skip}&limit=${limit}${filterParam}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching orders:", error);
      throw error;
    }
  }

  static async getTrendingProducts(): Promise<any> {
    try {
      const response = await axiosInstance.get(
        `/zerv-user-service/orders/trending-products`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching trending products:", error);
      throw error;
    }
  }
}
