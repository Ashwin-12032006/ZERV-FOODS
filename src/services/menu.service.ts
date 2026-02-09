import { axiosInstance } from "@/lib/axios";
import { UserResponse } from "./user.service";
import { IBranchResponse } from "@/interfaces/branch.interface";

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
interface DietaryOption {
  _id: string;
  dietaryOptionName: string;
  dietaryOptionId: string;
}

interface DietaryOptionsResponse {
  data: {
    totalItems: number;
    totalPages: number;
    skip: number;
    limit: number;
    items: DietaryOption[];
  };
}
export interface CategoryResponse {
  statusCode: number;
  timestamp: string;
  method: string;
  path: string;
  message: string;
  data: {
    items: {
      categoryName: string;
      restaurantId: string;
      description: string;
      items: Array<{ itemId: string; itemName: string }>;
      locations: Array<{ branchId: string; branchName: string }>;
      categoryImageUrl?: string;
      sequence: number;
      isAvailable: boolean;
      isDeleted: boolean;
      categoryId: string;
      createdAt: string;
      updatedAt: string;
    }[];
  };
}

export interface Product {
  _id: string;
  restaurantId: string;
  locations: { branchId: string; isAvailable: boolean }[];
  categories: string[];
  productName: string;
  description: string;
  price: number;
  imageUrl: string;
  modifierGroups: string[];
  dietaryOptions: { dietaryOptionId: string; dietaryOptionName: string }[];
  isFeatured: boolean;
  isAvailable: boolean;
  isDeleted: boolean;
  productId: string;
  pointsToAdd: number;
  pointsToRedeem: number;
  imageName?: string;
}

export interface ProductResponse {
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
    items: Product[];
  };
}

export interface CategoryDetailsResponse {
  statusCode: number;
  timestamp: string;
  method: string;
  path: string;
  message: string;
  data: {
    _id: string;
    categoryId: string;
    categoryName: string;
    restaurantId: string;
    description: string;
    items: Array<{
      _id: string;
      restaurantId: string;
      locations: string[];
      categories: string[];
      productId: string;
      productName: string;
      description: string;
      price: number;
      imageUrl: string;
      modifierGroups: string[];
      dietaryOptions: string[];
      isFeatured: boolean;
      isAvailable: boolean;
      isDeleted: boolean;
      pointsToAdd: number;
      pointsToRedeem: number;
      createdAt: string;
      updatedAt: string;
      __v: number;
    }>;
    locations: Array<{
      branchId: string;
      branchName: string
    }>;
    sequence: number;
    isAvailable: boolean;
    isDeleted: boolean;
    createdAt: string;
    updatedAt: string;
    __v: number;
  };
}

export class MenuService {
  static async getBranchById(
    branchId: string
  ): Promise<IBranchResponse["data"]> {
    try {
      const response = await axiosInstance.get<IBranchResponse>(
        `/zerv-menu-service/branch/${branchId}`
      );
      return response.data.data; // Return the data property from the response
    } catch (error) {
      console.error("Error fetching branch by ID:", error);
      throw error;
    }
  }

  static async getMenuByBranchId(branchId: string): Promise<MenuResponse> {
    try {
      const response = await axiosInstance.get(
        `/zerv-menu-service/branch/${branchId}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching menu by branch ID:", error);
      throw error;
    }
  }

  static async getAllMenuItems(): Promise<MenuResponse> {
    try {
      const response = await axiosInstance.get("/zerv-menu-service/menu");
      return response.data;
    } catch (error) {
      console.error("Error fetching all menu items:", error);
      throw error;
    }
  }

  static async getMenuItemById(menuItemId: string, branchId?: string): Promise<any> {
    try {
      const response = await axiosInstance.get(
        `/zerv-menu-service/product/${menuItemId}/customer-view${branchId ? `?branchId=${branchId}` : ""}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching menu item by ID:", error);
      throw error;
    }
  }

  static async getMenuCategories(branchId?: string): Promise<any> {
    try {
      const response = await axiosInstance.get(
        `/zerv-menu-service/categories${branchId ? `?branchId=${branchId}` : ""}`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching menu categories:", error);
      throw error;
    }
  }

  static async getMenuItemsByCategory(
    categoryId: string
  ): Promise<MenuResponse> {
    try {
      const response = await axiosInstance.get(
        `/zerv-menu-service/category/${categoryId}/items`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching menu items by category:", error);
      throw error;
    }
  }

  static async getCategoriesByBranchId(
    branchId: string
  ): Promise<CategoryResponse> {
    try {
      // Do NOT include branchId at the top level (not in schema and would filter out all docs)
      // Include availability via $elemMatch to keep categories for the branch
      const filter = {
        locations: {
          $elemMatch: {
            branchId: branchId,
            isAvailable: true,
          },
        },
      } as const;

      const response = await axiosInstance.get(
        `/zerv-menu-service/category?filter=${encodeURIComponent(JSON.stringify(filter))}&nonPaginated=true`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching categories by branch ID:", error);
      throw error;
    }
  }
  static async getItemsByCategoriesByBranchId(
    branchId: string
  ): Promise<CategoryResponse> {
    try {
      const response = await axiosInstance.get(
        `/zerv-menu-service/category?filter={"locations.branchId":"${branchId}", "isDeleted":false}&nonPaginated=true`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching categories by branch ID:", error);
      throw error;
    }
  }

  static async getProductsByBranchAndCategory(
    branchId?: string,
    categoryId?: string,
    options?: Record<string, any>
  ): Promise<ProductResponse> {
    try {
      const filter: Record<string, any> = {
        ...options // Spread all options directly into filter
      };

      // Add branch and category if provided
      if (branchId) {
        filter["branchId"] = branchId;
      }
      if (categoryId) {
        filter.categories = categoryId;
      }

      const response = await axiosInstance.get(
        `/zerv-menu-service/product/availability?filter=${encodeURIComponent(JSON.stringify(filter))}&nonPaginated=true`
      );

      return response.data;
    } catch (error) {
      console.error("Error in getProductsByBranchAndCategory:", error);
      throw error;
    }
  }
  static async getProductsByCategory(
    branchId?: string,
    categoryId?: string,
    options?: Record<string, any>
  ): Promise<ProductResponse> {
    try {
      const filter: Record<string, any> = {
        ...options // Spread all options directly into filter
      };

      // Add branch and category if provided
      if (branchId) {
        filter["locations.branchId"] = branchId;
      }
      if (categoryId) {
        filter.categories = categoryId;
      }

      const response = await axiosInstance.get(
        `/zerv-menu-service/category/${categoryId}/details?filter=${encodeURIComponent(JSON.stringify(filter))}`
      );

      return response.data;
    } catch (error) {
      console.error("Error in getProductsByBranchAndCategory:", error);
      throw error;
    }
  }
  static async getAllBranches(): Promise<UserResponse> {
    try {
      const response = await axiosInstance.get(
        `/zerv-menu-service/branch`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching branches:", error);
      throw error;
    }
  }

  static async getCategoryDetails(categoryId: string): Promise<CategoryDetailsResponse> {
    try {
      const response = await axiosInstance.get(
        `/zerv-menu-service/category/${categoryId}/details`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching category details:", error);
      throw error;
    }
  }

  static async getProductsByBranchAvailability(branchId: string): Promise<ProductResponse> {
    try {
      const response = await axiosInstance.get(
        `/zerv-menu-service/product/availability?filter=${encodeURIComponent(JSON.stringify({
          isDeleted: false,
          locations: {
            $elemMatch: {
              branchId: branchId,
              isAvailable: true
            }
          }
        }))}&nonPaginated=true`
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching products availability by branch:", error);
      throw error;
    }
  }
  static async getAllDietaryOptions() {
    const response = await axiosInstance.get<DietaryOptionsResponse>(
      `/zerv-menu-service/dietary-options`
    );
    return response.data;
  }
}
