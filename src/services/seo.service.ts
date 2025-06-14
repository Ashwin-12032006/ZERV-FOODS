import { getDatabase } from "@/lib/mongodb";
import { SitemapService } from "./sitemap.service";

export class SEOService {
  static async generateTitle(
    host: string,
    protocol: string = "https"
  ): Promise<{ metaTitle: string; metaDescription: string; faviconUrl?: string }> {
    const fullUrl = `${protocol}://${host}`;

    try {
      const db = await getDatabase();
      const collection = db.collection("restaurants");
      const configCollection = db.collection("websiteconfigs");

      const restaurant = await collection.findOne({
        restaurantOriginUrl: { $in: [fullUrl] },
      });

      if (!restaurant) {
        return {
          metaTitle: "Restaurant Menu - Order Online",
          metaDescription: "Web App for Ohana Customer",
        };
      }

      const websiteConfig = await configCollection.findOne({
        restaurantId: restaurant.restaurantId,
      });

      console.log("WEBSITE CONFIG", websiteConfig);
      return {
        metaTitle: restaurant?.restaurantName || "Restaurant Menu - Order Online",
        metaDescription: websiteConfig?.section2?.content || "Web App for Ohana Customer",
        faviconUrl: websiteConfig?.theme?.logoUrl,
      };
    } catch (error) {
      console.error("Error generating title:", error);
      return {
        metaTitle: "Restaurant Menu - Order Online",
        metaDescription: "Web App for Ohana Customer",
      };
    }
  }

  static async generateBranchMetadata(
    branchId: string,
    host: string,
    protocol: string = "https"
  ): Promise<{ metaTitle: string; metaDescription: string; faviconUrl?: string }> {
    try {
      const db = await getDatabase();
      const branchCollection = db.collection("branches");
      const restaurantCollection = db.collection("restaurants");
      const configCollection = db.collection("websiteconfigs");

      // Get branch details
      const branch = await branchCollection.findOne({ branchId });

      if (!branch) {
        return {
          metaTitle: "Restaurant Location",
          metaDescription: "Find our restaurant location details",
        };
      }

      const restaurant = await restaurantCollection.findOne({
        restaurantId: branch.restaurantId,
      });

      let faviconUrl;
      if (restaurant) {
        const websiteConfig = await configCollection.findOne({
          restaurantId: restaurant.restaurantId,
        });
        faviconUrl = websiteConfig?.theme?.logoUrl;
      }

      const metaTitle = branch.name || "Restaurant Location";
      let metaDescription = `Visit ${branch.name || "our restaurant"}`;
      
      if (branch.address) {
        metaDescription += ` located at ${branch.address}`;
      }
      
      if (branch.phone) {
        metaDescription += `. Call us at ${branch.phone}`;
      }
      
      metaDescription += " for great food and service.";

      return {
        metaTitle,
        metaDescription,
        faviconUrl,
      };
    } catch (error) {
      console.error("Error generating branch metadata:", error);
      return {
        metaTitle: "Restaurant Location",
        metaDescription: "Find our restaurant location details",
      };
    }
  }
}
