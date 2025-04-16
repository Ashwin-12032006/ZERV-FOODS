import { axiosInstance } from "@/lib/axios";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

interface IAutoCompleteResponse {
  data: {
    predictions: {
      description: string;
      place_id: string;
      structured_formatting: {
        main_text: string;
        secondary_text: string;
      };
    }[];
  };
}

interface IPlaceDetailsResponse {
  data: {
    result: {
      geometry: {
        location: {
          lat: number;
          lng: number;
        };
      };
    };
  };
}

interface IDeliveryAvailabilityResponse {
  data: Array<{
    branchId: string;
    name: string;
    address: string;
    phone: string;
    email: string;
  }>;
}

export class AddressService {
  static async locateUser(lat: number, long: number) {
    const response = await axiosInstance.get(
      `${BASE_URL}/ohana-user-service/address/locate?lat=${lat}&long=${long}`
    );
    return response.data;
  }

  static async autoComplete(query: string): Promise<IAutoCompleteResponse> {
    const response = await axiosInstance.get(
      `${BASE_URL}/ohana-user-service/address/auto-complete?query=${query}`
    );
    return response.data;
  }

  static async getPlaceDetails(
    placeId: string
  ): Promise<IPlaceDetailsResponse> {
    const response = await axiosInstance.get(
      `${BASE_URL}/ohana-user-service/address/place-details?placeId=${placeId}`
    );
    return response.data;
  }

  static async checkDeliveryAvailability(
    address: string,
    coordinates: [number, number]
  ): Promise<IDeliveryAvailabilityResponse> {
    const response = await axiosInstance.post(
      `${BASE_URL}/ohana-user-service/delivery/availability/check`,
      {
        address,
        location: {
          type: "Point",
          coordinates,
        },
      }
    );
    return response.data;
  }
}
