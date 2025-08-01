import { getDatabase } from "@/lib/mongodb";
import { SitemapService } from "./sitemap.service";

// Types for JSON-LD schema
interface OpeningHoursSpecification {
  "@type": "OpeningHoursSpecification";
  dayOfWeek: string;
  opens: string;
  closes: string;
}

interface PostalAddress {
  "@type": "PostalAddress";
  streetAddress: string;
  addressLocality: string;
  addressRegion: string;
  postalCode: string;
  addressCountry: string;
}

interface GeoCoordinates {
  "@type": "GeoCoordinates";
  longitude: number;
  latitude: number;
}

interface RestaurantSchema {
  "@context": "https://schema.org";
  "@type": "Restaurant";
  name: string;
  priceRange?: string;
  logo?: string;
  sameAs?: string[];
  hasMenu?: string;
  address: PostalAddress;
  telephone: string;
  openingHoursSpecification: OpeningHoursSpecification[];
  servesCuisine: string[];
  paymentAccepted: string[];
  areaServed: string[];
  geo?: GeoCoordinates;
  url: string;
}

interface OrganizationSchema {
  "@context": "https://schema.org";
  "@type": "Organization";
  name: string;
  logo?: string;
  url: string;
  keywords: string[];
  subOrganization: RestaurantSchema[];
}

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

      return {
        metaTitle: websiteConfig?.meta?.metaTitle || "Restaurant Menu - Order Online",
        metaDescription: websiteConfig?.meta?.metaDescription || websiteConfig?.section2?.content || "Order for great food and service.",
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

  static async generateSchema(
    host: string,
    protocol: string = "https"
  ): Promise<string | null> {
    const fullUrl = `${protocol}://${host}`;

    try {
      const db = await getDatabase();
      const restaurantCollection = db.collection("restaurants");
      const branchCollection = db.collection("branches");
      const configCollection = db.collection("websiteconfigs");

      // Get restaurant data
      const restaurant = await restaurantCollection.findOne({
        restaurantOriginUrl: { $in: [fullUrl] },
      });

      if (!restaurant) {
        return null;
      }

      // Get website config for logo and catering info
      const websiteConfig = await configCollection.findOne({
        restaurantId: restaurant.restaurantId,
      });

      // Get all branches for this restaurant
      const branches = await branchCollection.find({
        restaurantId: restaurant.restaurantId,
        isDeleted: { $ne: true }
      }).toArray();

      if (branches.length === 0) {
        return null;
      }

      // Generate keywords
      const keywords = this.generateKeywords(branches, websiteConfig?.isCateringEnabled);

      // Determine if single or multi-location
      if (branches.length === 1) {
        return JSON.stringify(this.generateSingleLocationSchema(branches[0], websiteConfig, fullUrl, keywords));
      } else {
        return JSON.stringify(this.generateMultiLocationSchema(branches, websiteConfig, fullUrl, keywords));
      }

    } catch (error) {
      console.error("Error generating schema:", error);
      return null;
    }
  }

  private static generateKeywords(branches: any[], isCateringEnabled?: boolean): string[] {
    const keywords = [
      "Delivery",
      "Pickup", 
      "Lunch",
      "Dinner"
    ];

    // Add cuisine types from all branches
    const cuisineTypes = new Set<string>();
    branches.forEach(branch => {
      if (branch.cuisineType && Array.isArray(branch.cuisineType)) {
        branch.cuisineType.forEach((cuisine: any) => {
          if (cuisine.cuisineName) {
            cuisineTypes.add(cuisine.cuisineName);
          }
        });
      }
    });

    keywords.push(...Array.from(cuisineTypes));

    // Add catering if enabled
    if (isCateringEnabled) {
      keywords.push("Catering");
    }

    return keywords;
  }

  private static generateSingleLocationSchema(branch: any, websiteConfig: any, baseUrl: string, keywords: string[]): RestaurantSchema {
    const address = this.parseAddress(branch.address);
    
    return {
      "@context": "https://schema.org",
      "@type": "Restaurant",
      name: branch.name,
      priceRange: "$$", // Default, could be made configurable
      logo: websiteConfig?.theme?.logoUrl,
      sameAs: this.getSocialProfiles(websiteConfig),
      hasMenu: `${baseUrl}/menu`,
      address: address,
      telephone: branch.phone,
      openingHoursSpecification: this.generateOpeningHours(branch.hours?.storeHours),
      servesCuisine: this.extractCuisineTypes(branch.cuisineType),
      paymentAccepted: [
        "Credit Card",
        "Debit Card", 
        "Cash",
        "Online Payment"
      ],
      areaServed: [address.addressLocality],
      geo: branch.location ? {
        "@type": "GeoCoordinates",
        longitude: branch.location.coordinates[0],
        latitude: branch.location.coordinates[1]
      } : undefined,
      url: `${baseUrl}/locations/${branch.branchId}`
    };
  }

  private static generateMultiLocationSchema(branches: any[], websiteConfig: any, baseUrl: string, keywords: string[]): OrganizationSchema {
    return {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: websiteConfig?.restaurantName || branches[0]?.name,
      logo: websiteConfig?.theme?.logoUrl,
      url: baseUrl,
      keywords: keywords,
      subOrganization: branches.map(branch => {
        const address = this.parseAddress(branch.address);
        return {
          "@context": "https://schema.org",
          "@type": "Restaurant",
          name: branch.name,
          telephone: branch.phone,
          hasMenu: `${baseUrl}/menu`,
          address: address,
          geo: branch.location ? {
            "@type": "GeoCoordinates",
            longitude: branch.location.coordinates[0],
            latitude: branch.location.coordinates[1]
          } : undefined,
          url: `${baseUrl}/locations/${branch.branchId}`
        };
      })
    };
  }

  private static parseAddress(addressString: string): PostalAddress {
    // Simple address parsing - you might want to enhance this
    const parts = addressString.split(',').map(part => part.trim());
    
    return {
      "@type": "PostalAddress",
      streetAddress: parts[0] || "",
      addressLocality: parts[1] || "",
      addressRegion: parts[2] || "",
      postalCode: parts[3] || "",
      addressCountry: "US"
    };
  }

  private static generateOpeningHours(hours: any[]): OpeningHoursSpecification[] {
    if (!hours || !Array.isArray(hours)) {
      return [];
    }

    const openingHours: OpeningHoursSpecification[] = [];
    
    hours.forEach(day => {
      if (day.activeHours && Array.isArray(day.activeHours)) {
        day.activeHours.forEach((timeSlot: any) => {
          openingHours.push({
            "@type": "OpeningHoursSpecification",
            dayOfWeek: `https://schema.org/${day.day}`,
            opens: timeSlot.open,
            closes: timeSlot.close
          });
        });
      }
    });

    return openingHours;
  }

  private static extractCuisineTypes(cuisineType: any[]): string[] {
    if (!cuisineType || !Array.isArray(cuisineType)) {
      return [];
    }
    
    return cuisineType.map(cuisine => cuisine.cuisineName).filter(Boolean);
  }

  private static getSocialProfiles(websiteConfig: any): string[] {
    const socialProfiles = [];
    
    if (websiteConfig?.socialProfiles?.facebook) {
      socialProfiles.push(websiteConfig.socialProfiles.facebook);
    }
    if (websiteConfig?.socialProfiles?.instagram) {
      socialProfiles.push(websiteConfig.socialProfiles.instagram);
    }
    if (websiteConfig?.socialProfiles?.twitter) {
      socialProfiles.push(websiteConfig.socialProfiles.twitter);
    }
    
    return socialProfiles;
  }
}
