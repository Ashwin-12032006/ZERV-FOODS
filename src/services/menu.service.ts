import { axiosInstance } from "@/lib/axios";

export interface MenuResponse {
  success: boolean;
  data: {
    items: any[];
    total: number;
    page: number;
    limit: number;
  };
  message: string;
}

export interface CategoryResponse {
  statusCode: number;
  timestamp: string;
  method: string;
  path: string;
  message: string;
  data: Array<{
    _id: string;
    categoryName: string;
    restaurantId: string;
    description: string;
    items: Array<{itemId: string; itemName: string}>;
    locations: Array<{branchId: string; branchName: string}>;
    sequence: number;
    isAvailable: boolean;
    isDeleted: boolean;
    categoryId: string;
    createdAt: string;
    updatedAt: string;
    __v: number;
  }>;
}

export class MenuService {
  static async getMenuByBranchId(branchId: string): Promise<MenuResponse> {
    try {
      const response = await axiosInstance.get(`/api/ohana-menu-service/branch/${branchId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching menu by branch ID:", error);
      throw error;
    }
  }

  static async getAllMenuItems(): Promise<MenuResponse> {
    try {
      const response = await axiosInstance.get('/api/ohana-menu-service/menu');
      return response.data;
    } catch (error) {
      console.error("Error fetching all menu items:", error);
      throw error;
    }
  }

  static async getMenuItemById(menuItemId: string): Promise<any> {
    try {
      const response = await axiosInstance.get(`/api/ohana-menu-service/menu/${menuItemId}`);
      return response.data;
    } catch (error) {
      console.error("Error fetching menu item by ID:", error);
      throw error;
    }
  }

  static async getMenuCategories(): Promise<any> {
    try {
      const response = await axiosInstance.get('/api/ohana-menu-service/categories');
      return response.data;
    } catch (error) {
      console.error("Error fetching menu categories:", error);
      throw error;
    }
  }

  static async getMenuItemsByCategory(categoryId: string): Promise<MenuResponse> {
    try {
      const response = await axiosInstance.get(`/api/ohana-menu-service/category/${categoryId}/items`);
      return response.data;
    } catch (error) {
      console.error("Error fetching menu items by category:", error);
      throw error;
    }
  }

  static async getCategoriesByBranchId(branchId: string): Promise<CategoryResponse> {
    try {
      const response = await axiosInstance.get(
        `/api/ohana-menu-service/category/custom?filter={"locations.branchId":"${branchId}"}`,
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching categories by branch ID:", error);
      throw error;
    }
  }
} 