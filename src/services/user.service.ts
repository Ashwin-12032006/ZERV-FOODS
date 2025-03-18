import { axiosInstance } from "@/lib/axios";
import { v4 as uuidv4 } from 'uuid';

export interface UserResponse {
  items: any;
  success: boolean;
  data: any;
  message: string;
}

export interface CartResponse {
  statusCode: number;
  timestamp: string;
  method: string;
  path: string;
  message: string;
  data: {
    branchId: string;
    orderType: string;
    items: Array<{
      productId: string;
      quantity: number;
      modifierGroups?: Array<{
        modifierGroupId: string;
        modifierOptions: string[];
      }>;
    }>;
    deliveryTipAmount?: number;
  };
}

// Add interface for order creation
interface CreateOrderRequest {
  orderDateTime: string;
  userId: string;
  customerInfo: {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
  };
  address: {
    apartment: string;
    streetAdresss: string; // Note: API expects three 's'
    city: string;
    zipCode: string;
  };
}

// Add this interface for the order response
export interface OrderDetailsResponse {
  statusCode: number;
  timestamp: string;
  method: string;
  path: string;
  message: string;
  data: {
    _id: string;
    restaurantId: string;
    orderDateTime: string;
    orderStatus: string;
    items: Array<{
      productId: string;
      productName: string;
      description: string;
      price: number;
      pointsToAdd: number;
      pointsToRedeem: number;
      imageUrl: string;
      quantity: number;
      modifierGroups?: Array<{
        modifierGroupId: string;
        modifierGroupName: string;
        options: Array<{
          modifierOptionId: string;
          modifierOptionName: string;
          modifierOptionPrice: number;
        }>;
      }>;
    }>;
    userId: string;
    branchId: string;
    address: {
      apartment: string;
      streetAdresss: string;
      city: string;
      zipCode: string;
    };
    subtotal: number;
    taxes: number;
    total: number;
    pointsToAdd: number;
    pointsToRedeem: number;
    orderId: string;
    createdAt: string;
    updatedAt: string;
  };
}

export class UserService {
  /**
   * Generate a new user ID if one doesn't exist
   */
  static generateUserId(): string {
    // Generate a UUID for anonymous users
    return uuidv4();
  }

  /**
   * Get user cart by user ID
   */
  static async getCart(userId: string): Promise<CartResponse> {
    try {
      const response = await axiosInstance.get(
        `/api/ohana-user-service/cart/${userId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching user cart:", error);
      throw error;
    }
  }

  /**
   * Update user cart
   */
  static async updateCart(userId: string, cartData: any): Promise<CartResponse> {
    try {
      const response = await axiosInstance.put(
        `/api/ohana-user-service/cart/${userId}`,
        cartData,
      );
      return response.data;
    } catch (error) {
      console.error("Error updating user cart:", error);
      throw error;
    }
  }

  /**
   * Get user profile
   */
  static async getUserProfile(userId: string): Promise<UserResponse> {
    try {
      const response = await axiosInstance.get(
        `/api/ohana-user-service/user/${userId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching user profile:", error);
      throw error;
    }
  }

  /**
   * Update user profile
   */
  static async updateUserProfile(userId: string, userData: any): Promise<UserResponse> {
    try {
      const response = await axiosInstance.put(
        `/api/ohana-user-service/user/${userId}`,
        userData
      );
      return response.data;
    } catch (error) {
      console.error("Error updating user profile:", error);
      throw error;
    }
  }

  /**
   * Get user orders
   */
  static async getUserOrders(userId: string): Promise<UserResponse> {
    try {
      const response = await axiosInstance.get(
        `/api/ohana-user-service/orders/${userId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching user orders:", error);
      throw error;
    }
  }

  /**
   * Get order details
   */
  static async getOrderDetails(orderId: string): Promise<OrderDetailsResponse> {
    try {
      const response = await axiosInstance.get(
        `/api/ohana-user-service/orders/${orderId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching order details:", error);
      throw error;
    }
  }

  /**
   * Clear user cart
   */
  static async clearCart(userId: string): Promise<CartResponse> {
    try {
      const response = await axiosInstance.delete(
        `/api/ohana-user-service/cart/${userId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error clearing user cart:", error);
      throw error;
    }
  }

  /**
   * Create new order
   */
  static async createOrder(orderData: CreateOrderRequest): Promise<UserResponse> {
    try {
      const response = await axiosInstance.post(
        `/api/ohana-user-service/orders`,
        orderData
      );
      return response.data;
    } catch (error) {
      console.error("Error creating order:", error);
      throw error;
    }
  }

  /**
   * Get all branches
   */
  static async getAllBranches(): Promise<UserResponse> {
    try {
      const response = await axiosInstance.get(
        `/api/ohana-menu-service/branch`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching branches:", error);
      throw error;
    }
  }

  /**
   * Get branch by ID
   */
  static async getBranchById(branchId: string): Promise<UserResponse> {
    try {
      const response = await axiosInstance.get(
        `/api/ohana-menu-service/branch/${branchId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching branch:", error);
      throw error;
    }
  }
} 