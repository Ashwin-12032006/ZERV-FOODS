const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

import { IWebsiteConfig } from "@/interfaces/webconfig.interface";

export interface WebsiteConfigResponse {
  data: IWebsiteConfig;
}

export const WebConfigService = {
  async getWebsiteConfig(): Promise<WebsiteConfigResponse> {
    const response = await fetch(
      `${API_BASE_URL}/api/ohana-menu-service/website-config`
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch website config: ${response.status}`);
    }

    return response.json();
  },
};
