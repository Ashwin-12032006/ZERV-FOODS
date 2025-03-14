import { IBranchResponse } from "@/interfaces/branch.interface";
import axios from "axios";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export const BranchService = {
  async getAllBranches(): Promise<IBranchResponse> {
    try {
      const response = await axios.get(
        `${API_BASE_URL}/ohana-menu-service/branch`
      );
      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(
          `Failed to fetch branch response: ${error.response?.status}`
        );
      }
      throw error;
    }
  },
};
