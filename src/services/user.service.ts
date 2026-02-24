import { axiosInstance } from "@/lib/axios";
import { v4 as uuidv4 } from 'uuid';
import axios from 'axios';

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
    orderDate: string;
    orderStatus: string;
    branchInfo: {
      branchId: string;
      name: string;
      address: string;
      phone: string;
      email: string;
      timezone: string;
    };
    orderType: string;
    items: Array<{
      productId: string;
      productName: string;
      description: string;
      price: number;
      pointsToAdd: number;
      pointsToRedeem: number;
      imageUrl: string;
      quantity: number;
      specialInstructions?: string; // Item-level special instructions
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
    specialInstruction?: string; // Order-level special instructions
    includeUtensils?: boolean;
    subtotal: number;
    taxes: number;
    total: number;
    pointsToAdd: number;
    totalPointsToBeAdded: number;
    totalRefundAmount: number;
    tip: number;
    deliveryTipAmount: number;
    platformFee: number;
    pointsToRedeem: number;
    orderId: string;
    createdAt: string;
    updatedAt: string;
    paymentStatus: string;
  };
}

// Add this interface after the other interfaces
interface RewardsResponse {
  statusCode: number;
  timestamp: string;
  method: string;
  path: string;
  message: string;
  data: {
    totalItems: number;
    totalPages: number;
    skip: number;
    limit: number;
    items: Array<{
      _id: string;
      userId: string;
      rewardPoints: number;
      restaurantId: string;
      isDeleted: boolean;
      rewardId: string;
      createdAt: string;
      updatedAt: string;
    }>;
  };
}

export interface RewardsByDateResponse {
  statusCode: number;
  timestamp: string;
  method: string;
  path: string;
  message: string;
  data: {
    totalRewardPoints: number;
    totalUsers: number;
  };
}

export enum RewardAdjustmentTypes {
  ADD = 'add',
  SUBTRACT = 'subtract'
}

interface RewardTransactionLog {
  _id: string;
  userId: string;
  adjustType: 'add' | 'subtract';
  quantity: number;
  reason: string;
  adjustedBy: string;
  createdAt: string;
  updatedAt: string;
  restaurantId: string;
}

interface RewardTransactionLogsResponse {
  statusCode: number;
  timestamp: string;
  method: string;
  path: string;
  message: string;
  data: {
    totalItems: number;
    totalPages: number;
    skip: number;
    limit: number;
    items: RewardTransactionLog[];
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
        `/zerv-user-service/cart/user/${userId}`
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
  static async updateCart(
    userId: string,
    cartData: any,
    cancelToken?: any
  ): Promise<CartResponse> {
    try {
      const response = await axiosInstance.put(
        `/zerv-user-service/cart/${userId}`,
        cartData,
        { cancelToken }
      );
      return response.data;
    } catch (error) {
      if (axios.isCancel(error)) {
        console.log('Request canceled:', error.message);
        throw error;
      }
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
        `/zerv-user-service/user/${userId}`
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
  static async updateUserProfile(
    userId: string,
    userData: any
  ): Promise<UserResponse> {
    try {
      const response = await axiosInstance.put(
        `/zerv-user-service/user/${userId}`,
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
        `/zerv-user-service/orders/${userId}`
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
        `/zerv-user-service/orders/${orderId}`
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
        `/zerv-user-service/cart/${userId}`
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
  static async createOrder(
    orderData: CreateOrderRequest
  ): Promise<UserResponse> {
    try {
      const response = await axiosInstance.post(
        `/zerv-user-service/orders`,
        orderData
      );
      return response.data;
    } catch (error) {
      console.error("Error creating order:", error);
      throw error;
    }
  }

  /**
   * Delete user account
   */
  static async deleteUser(userId: string): Promise<UserResponse> {
    try {
      const response = await axiosInstance.delete(
        `/zerv-user-service/user/${userId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error deleting user account:", error);
      throw error;
    }
  }

  /**
   * Get user rewards
   */
  static async getUserRewards(userId: string): Promise<RewardsResponse> {
    try {
      const response = await axiosInstance.get(
        `/zerv-user-service/rewards`,
        {
          params: {
            filter: JSON.stringify({ userId })
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching user rewards:", error);
      throw error;
    }
  }

  /**
   * Get user reward transaction logs
   */
  static async getRewardTransactionLogs(
    userId: string,
    skip: number = 0,
    limit: number = 10
  ): Promise<RewardTransactionLogsResponse> {
    try {
      const response = await axiosInstance.get(
        `/zerv-user-service/rewards/transaction-logs`,
        {
          params: {
            filter: JSON.stringify({ userId }),
            skip: Math.max(0, skip), // Ensure skip is never negative
            limit
          }
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching reward transaction logs:", error);
      throw error;
    }
  }

  static async getRewardsByDate(date?: string): Promise<RewardsByDateResponse> {
    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";

      const response = await axiosInstance.get(
        `/zerv-user-service/rewards/by-date`,
        {
          params: {
            date:date
          },
          headers: {
            "Origin": origin
          }
        }
      );
      
      return response.data;
    } catch (error) {
      console.error("Error fetching rewards by date:", error);
      throw error;
    }
  }
}