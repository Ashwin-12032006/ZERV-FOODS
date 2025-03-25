import { axiosInstance } from "@/lib/axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

export class AddressService {
  static async locateUser(lat: number, long: number) {
    const response = await axiosInstance.get(
      `${BASE_URL}/ohana-user-service/address/locate?lat=${lat}&long=${long}`
    );
    return response.data;
  }
}
