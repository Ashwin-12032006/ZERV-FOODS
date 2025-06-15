import { getDatabase } from "@/lib/mongodb";

export interface SitemapUrl {
  url: string;
  lastModified?: Date;
  changeFrequency?:
    | "always"
    | "hourly"
    | "daily"
    | "weekly"
    | "monthly"
    | "yearly"
    | "never";
  priority?: number;
}

export interface RestaurantMetadata {
  restaurantId: string;
  restaurantName: string;
  description?: string;
}

export class SitemapService {
  static async getRestaurantByHost(host: string): Promise<any | null> {
    try {
      const db = await getDatabase();
      const collection = db.collection("restaurants");

      const restaurant = await collection.findOne({
        restaurantOriginUrl: { $in: [host] },
      });

      return restaurant;
    } catch (error) {
      console.error("Error fetching restaurant by host:", error);
      throw error;
    }
  }

  static async getProductsByRestaurantId(restaurantId: string): Promise<any[]> {
    try {
      const db = await getDatabase();
      const collection = db.collection("products");

      const products = await collection.find({ restaurantId }).toArray();
      return products;
    } catch (error) {
      console.error("Error fetching products by restaurant ID:", error);
      throw error;
    }
  }

  static async getBranchesByRestaurantId(restaurantId: string): Promise<any[]> {
    try {
      const db = await getDatabase();
      const collection = db.collection("branches");

      const branches = await collection
        .find({ restaurantId, isDeleted: { $in: [null, false] } })
        .toArray();
      return branches;
    } catch (error) {
      console.error("Error fetching branches by restaurant ID:", error);
      throw error;
    }
  }

  static async getProductBySlug(
    slug: string,
    restaurantId?: string
  ): Promise<any | null> {
    try {
      const db = await getDatabase();
      const collection = db.collection("products");

      let product = await collection.findOne({ productId: slug });

      if (!product) {
        const filter: any = {};
        if (restaurantId) {
          filter.restaurantId = restaurantId;
        }

        const products = await collection.find(filter).toArray();

        product =
          products.find(
            (p) => p.productName && this.createSlug(p.productName) === slug
          ) || null;
      }

      return product;
    } catch (error) {
      console.error("Error fetching product by slug:", error);
      throw error;
    }
  }

  static async getBranchBySlug(
    slug: string,
    restaurantId?: string
  ): Promise<any | null> {
    try {
      const db = await getDatabase();
      const collection = db.collection("branches");

      let branch = await collection.findOne({ branchId: slug });

      if (!branch) {
        const filter: any = { isDeleted: { $in: [null, false] } };
        if (restaurantId) {
          filter.restaurantId = restaurantId;
        }

        const branches = await collection.find(filter).toArray();

        branch =
          branches.find(
            (b) => b.name && this.createSlug(b.name) === slug
          ) || null;
      }

      return branch;
    } catch (error) {
      console.error("Error fetching branch by slug:", error);
      throw error;
    }
  }

  static createSlug(text: string): string {
    return text
      .toLowerCase()
      .trim()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");
  }

  static async generateSitemapUrls(
    originUrl: string,
    protocol: string = "https"
  ): Promise<SitemapUrl[]> {
    try {
      const baseUrl = `${protocol}://${originUrl}`;
      const urls: SitemapUrl[] = [];

      urls.push({
        url: baseUrl,
        lastModified: new Date(),
        changeFrequency: "daily",
        priority: 1.0,
      });

      const restaurant = await this.getRestaurantByHost(baseUrl);

      if (!restaurant) {
        console.warn(`No restaurant found for host: ${baseUrl}`);
        return urls;
      }

      const products = await this.getProductsByRestaurantId(
        restaurant.restaurantId
      );

      products.forEach((product) => {
        if (product.productId && product.productName) {
          const productSlug = this.createSlug(product.productName);
          urls.push({
            url: `${baseUrl}/items/${productSlug}`,
            lastModified: new Date(
              product.updatedAt || product.createdAt || new Date()
            ),
            changeFrequency: "weekly",
            priority: 0.8,
          });
        }
      });

      const branches = await this.getBranchesByRestaurantId(
        restaurant.restaurantId
      );

      branches.forEach((branch) => {
        if (branch.branchId && branch.name) {
          const branchSlug = this.createSlug(branch.name);
          urls.push({
            url: `${baseUrl}/locations/${branchSlug}`,
            lastModified: new Date(
              branch.updatedAt || branch.createdAt || new Date()
            ),
            changeFrequency: "monthly",
            priority: 0.7,
          });
        }
      });

      return urls;
    } catch (error) {
      console.error("Error generating sitemap URLs:", error);
      throw error;
    }
  }

  static generateXmlSitemap(urls: SitemapUrl[]): string {
    const xmlHeader = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`;

    const xmlFooter = `</urlset>`;

    const urlElements = urls
      .map((urlData) => {
        let urlElement = `  <url>
    <loc>${urlData.url}</loc>`;

        if (urlData.lastModified) {
          urlElement += `
    <lastmod>${urlData.lastModified.toISOString()}</lastmod>`;
        }

        if (urlData.changeFrequency) {
          urlElement += `
    <changefreq>${urlData.changeFrequency}</changefreq>`;
        }

        if (urlData.priority !== undefined) {
          urlElement += `
    <priority>${urlData.priority}</priority>`;
        }

        urlElement += `
  </url>`;

        return urlElement;
      })
      .join("\n");

    return `${xmlHeader}
${urlElements}
${xmlFooter}`;
  }
}
