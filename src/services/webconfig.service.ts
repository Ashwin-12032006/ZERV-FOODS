const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

import { IWebsiteConfig } from "@/interfaces/webconfig.interface";

export interface WebsiteConfigResponse {
  data: IWebsiteConfig;
}

export const WebConfigService = {
  async getWebsiteConfig(): Promise<WebsiteConfigResponse> {
    const response = await fetch(
      `${API_BASE_URL}/zerv-menu-service/website-config`,
      { cache: "no-store" }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch website config: ${response.status}`);
    }

    return response.json();
  },

  async getWebsiteConfigServerSide(
    host?: string
  ): Promise<WebsiteConfigResponse | null> {
    try {
      const headers: HeadersInit = {};

      if (host) {
        headers["host"] = host;
      }

      const response = await fetch(
        `${API_BASE_URL}/zerv-menu-service/website-config`,
        {
          headers,
          next: { revalidate: 3600 }, // Cache for 1 hour
        }
      );

      if (!response.ok) {
        console.warn(`Failed to fetch website config: ${response.status}`);
        return null;
      }

      return response.json();
    } catch (error) {
      console.error("Error fetching website config server-side:", error);
      return null;
    }
  },
};
