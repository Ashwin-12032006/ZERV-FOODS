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
  servesCuisine?: string[];
  paymentAccepted: string[];
  areaServed: string[];
  geo?: GeoCoordinates;
  url: string;
}

interface SubOrganizationRestaurant {
  "@context": "https://schema.org";
  "@type": "Restaurant";
  name: string;
  telephone: string;
  hasMenu: string;
  address: PostalAddress;
  geo?: GeoCoordinates;
  url: string;
}

interface OrganizationSchema {
  "@context": "https://schema.org";
  "@type": "Organization";
  name: string;
  logo?: string;
  url: string;
  keywords?: string[];
  subOrganization: SubOrganizationRestaurant[];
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
        return JSON.stringify(this.generateSingleLocationSchema(branches[0], websiteConfig, restaurant, fullUrl, keywords));
      } else {
        return JSON.stringify(this.generateMultiLocationSchema(branches, websiteConfig, restaurant, fullUrl, keywords));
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

  private static generateSingleLocationSchema(branch: any, websiteConfig: any, restaurant: any, baseUrl: string, keywords: string[]): RestaurantSchema {
    const address = this.parseAddress(branch.address);
    
    return {
      "@context": "https://schema.org",
      "@type": "Restaurant",
      name: restaurant?.restaurantName || websiteConfig?.restaurantName || branch.name,
      priceRange: "$$", // Default, could be made configurable
      ...(restaurant?.keywords && Array.isArray(restaurant.keywords) ? { servesCuisine: restaurant.keywords } : {}),
      logo: websiteConfig?.theme?.logoUrl,
      sameAs: this.getSocialProfiles(websiteConfig),
      hasMenu: `${baseUrl}/menu`,
      address: address,
      telephone: this.formatPhoneNumber(branch.phone),
      openingHoursSpecification: this.generateOpeningHours(branch.hours?.storeHours),
      ...(restaurant?.itemListElement && Array.isArray(restaurant.itemListElement) ? {
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          "itemListElement": restaurant.itemListElement
        }
      } : {}),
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

  private static generateMultiLocationSchema(branches: any[], websiteConfig: any, restaurant: any, baseUrl: string, keywords: string[]): OrganizationSchema {
    return {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: restaurant?.restaurantName || websiteConfig?.restaurantName || branches[0]?.name,
      logo: websiteConfig?.theme?.logoUrl,
      url: baseUrl,
      ...(restaurant?.keywords && Array.isArray(restaurant.keywords) ? { keywords: restaurant.keywords } : {}),
      subOrganization: branches.map(branch => {
        const address = this.parseAddress(branch.address);
        return {
          "@context": "https://schema.org",
          "@type": "Restaurant",
          name: branch.name,
          telephone: this.formatPhoneNumber(branch.phone),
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
    if (!addressString) {
      return {
        "@type": "PostalAddress",
        streetAddress: "",
        addressLocality: "",
        addressRegion: "",
        postalCode: "",
        addressCountry: "US"
      };
    }

    // Split by comma and trim each part
    const parts = addressString.split(',').map(part => part.trim());
    
    let streetAddress = "";
    let addressLocality = "";
    let addressRegion = "";
    let postalCode = "";

    if (parts.length >= 1) {
      streetAddress = parts[0];
    }

    if (parts.length >= 2) {
      addressLocality = parts[1];
    }

    if (parts.length >= 3) {
      // Handle "TN 37211" format - split by space to separate state and zip
      const stateZipPart = parts[2];
      const stateZipMatch = stateZipPart.match(/^([A-Z]{2})\s+(\d{5})$/);
      
      if (stateZipMatch) {
        addressRegion = stateZipMatch[1].trim();
        postalCode = stateZipMatch[2].trim();
      } else {
        // Fallback: treat the whole part as postal code
        postalCode = stateZipPart;
      }
    }

    return {
      "@type": "PostalAddress",
      streetAddress: streetAddress,
      addressLocality: addressLocality,
      addressRegion: addressRegion,
      postalCode: postalCode,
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

  private static formatPhoneNumber(phone: string): string {
    if (!phone) return "";
    
    // Remove all non-digit characters
    const digits = phone.replace(/\D/g, '');
    
    // Handle different formats
    if (digits.length === 11 && digits.startsWith('1')) {
      // +1-555-123-9826 -> (555) 123-9826
      return `(${digits.slice(1, 4)}) ${digits.slice(4, 7)}-${digits.slice(7)}`;
    } else if (digits.length === 11 && !digits.startsWith('1')) {
      // 43773488899 -> (437) 734-8889
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    } else if (digits.length === 10) {
      // 5551239826 -> (555) 123-9826
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    } else if (digits.length === 7) {
      // 1234567 -> (123) 456-7
      return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
    } else {
      // Fallback: return as-is if format is unrecognized
      return phone;
    }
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
