import { getDatabase } from "@/lib/mongodb";
import { SEOService } from "@/services/seo.service";
import { SitemapService } from "@/services/sitemap.service";
import { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

interface Product {
  productId: string;
  productName: string;
  description?: string;
  price?: number;
  imageUrl?: string;
  restaurantId?: string;
  locations?: Array<{ branchId: string }>;
  updatedAt?: string;
  createdAt?: string;
  branchNames?: string[];
}


interface PageProps {
  params: {
    productId: string;
  };
}

async function getProduct(productIdOrSlug: string): Promise<Product | null> {
  try {
    let product = await SitemapService.getProductBySlug(productIdOrSlug);

    if (!product) {
      const db = await getDatabase();
      const collection = db.collection("products");
      product = (await collection.findOne({
        productId: productIdOrSlug,
      })) as Product | null;
    }

    if (!product) {
      return null;
    }

    let branchNames: string[] = [];
    if (product.locations && product.locations.length > 0) {
      const db = await getDatabase();
      const branchCollection = db.collection("branches");
      const branchIds = product.locations.map((loc: { branchId: string }) => loc.branchId);
      
      const branches = await branchCollection.find({
        branchId: { $in: branchIds }
      }).toArray();
      
      branchNames = branches.map(branch => branch.name).filter(Boolean);
    }

    return {
      ...product,
      branchNames
    } as Product;
  } catch (error) {
    console.error("Error fetching product:", error);
    return null;
  }
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const product = await getProduct(params?.productId);

  if (!product) {
    return {
      title: "Product Not Found",
      description: "The requested product could not be found.",
    };
  }

  return {
    title: `${product.productName} | Restaurant Menu`,
    description:
      product.description ||
      `Order ${product.productName} from our restaurant. Fresh and delicious!`,
    keywords: `${product.productName}, restaurant, food, order online, menu`,
    openGraph: {
      title: product.productName,
      description:
        product.description ||
        `Order ${product.productName} from our restaurant`,
      images: product.imageUrl ? [{ url: product.imageUrl }] : [],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: product.productName,
      description:
        product.description ||
        `Order ${product.productName} from our restaurant`,
      images: product.imageUrl ? [product.imageUrl] : [],
    },
    robots: {
      index: true,
      follow: true,
    },
  };
}

export default async function ProductPage({ params }: PageProps) {
  const product = await getProduct(params?.productId);

  if (!product) {
    notFound();
  }

  return (
    <main className="max-w-screen-2xl mx-auto mt-4 p-4 font-montserrat">
      <div className="max-w-4xl mx-auto">
        <article itemScope itemType="https://schema.org/Product">
          <header>
            <h1
              className="text-3xl md:text-5xl font-bold text-primary mb-8"
              itemProp="name"
            >
              {product.productName}
            </h1>
          </header>

          <div className="space-y-6">
            {product.imageUrl && (
              <div className="flex flex-col md:flex-row gap-4 items-start">
                <div className="w-[300px]">
                  <img
                    src={product.imageUrl}
                    alt={product.productName}
                    className="w-full h-auto rounded-lg shadow-lg"
                    itemProp="image"
                  />
                </div>
                <div className="flex flex-col gap-4">
                  {product.description && (
                    <div className="prose max-w-none">
                      <h2 className="text-xl font-semibold mb-1">
                        Description
                      </h2>
                      <p
                        className="text-gray-700 leading-relaxed"
                        itemProp="description"
                      >
                        {product.description}
                      </p>
                    </div>
                  )}
                  {product.price && (
                    <div className="prose max-w-none">
                      <h2 className="text-xl font-semibold mb-1">Price</h2>
                      <p
                        className="text-gray-700 leading-relaxed"
                        itemProp="description"
                      >
                        {product.price.toLocaleString("en-IN", {
                          style: "currency",
                          currency: "INR",
                        })}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="mt-8 p-6 bg-gray-50 rounded-lg flex flex-col gap-3">
              <h2 className="text-xl font-semibold">About This Item</h2>
              <p className="text-gray-600">
                Best {product.productName}
                {product.branchNames && product.branchNames.length > 0 && (
                  <> in {
                    product.branchNames.length === 1 
                      ? product.branchNames[0]
                      : product.branchNames.length === 2
                      ? product.branchNames.join(" and ")
                      : product.branchNames.slice(0, -1).join(", ") + " and " + product.branchNames[product.branchNames.length - 1]
                  }</>
                )}.
                Order online for pickup or delivery to enjoy this item.
               </p>
              <div className="">
                <Link
                  href={`/menu`}
                  className="bg-primary text-white px-4 py-2 rounded-md font-medium hover:bg-primary-hover"
                >
                  View Menu
                </Link>
              </div>
            </div>

            <script
              type="application/ld+json"
              dangerouslySetInnerHTML={{
                __html: JSON.stringify({
                  "@context": "https://schema.org",
                  "@type": "Product",
                  name: product.productName,
                  description:
                    product.description ||
                    `Delicious ${product.productName} from our restaurant`,
                  image: product.imageUrl || "",
                }),
              }}
            />
          </div>
        </article>
      </div>
    </main>
  );
}
