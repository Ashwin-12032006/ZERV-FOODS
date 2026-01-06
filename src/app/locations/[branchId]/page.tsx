import { getDatabase } from "@/lib/mongodb";
import { SitemapService } from "@/services/sitemap.service";
import { SEOService } from "@/services/seo.service";
import { headers } from "next/headers";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { Mail, MapPin, Phone } from "lucide-react";
import Link from "next/link";

export const dynamic = 'force-dynamic';

interface BranchPageProps {
  params: {
    branchId: string;
  };
}

interface Branch {
  _id: string;
  branchId: string;
  restaurantId: string;
  name: string;
  email?: string;
  phone?: string;
  address?: string;
  isDeleted: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export async function generateMetadata({
  params,
}: BranchPageProps): Promise<Metadata> {
  try {
    const headersList = await headers();
    const host = headersList.get("host") || "";
    const protocol = headersList.get("x-forwarded-proto") || "https";

    const metaData = await SEOService.generateBranchMetadata(
      params.branchId,
      host,
      protocol
    );

    const metadata: Metadata = {
      title: metaData.metaTitle,
      description: metaData.metaDescription,
    };

    if (metaData.faviconUrl) {
      metadata.icons = {
        icon: metaData.faviconUrl,
        shortcut: metaData.faviconUrl,
        apple: metaData.faviconUrl,
      };
    }

    return metadata;
  } catch (error) {
    console.error("Error generating branch metadata:", error);
    return {
      title: "Restaurant Location",
      description: "Find our restaurant location details",
    };
  }
}

async function getBranchById(branchIdOrSlug: string): Promise<Branch | null> {
  try {
    const branch = await SitemapService.getBranchBySlug(branchIdOrSlug);

    if (!branch) {
      const db = await getDatabase();
      const collection = db.collection("branches");
      const fallbackBranch = (await collection.findOne({
        branchId: branchIdOrSlug,
        isDeleted: false,
      })) as Branch | null;
      return fallbackBranch;
    }

    return branch as Branch;
  } catch (error) {
    console.error("Error fetching branch:", error);
    return null;
  }
}

export default async function BranchPage({ params }: BranchPageProps) {
  const branch = await getBranchById(params.branchId);

  if (!branch) {
    notFound();
  }

  return (
    <main className="min-h-screen bg-gray-50 py-12 ">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white rounded-lg p-8 font-montserrat">
          <div className="text-center mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              {branch.name}
            </h1>
            <div className="w-24 h-1 bg-primary mx-auto"></div>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Contact Information
              </h2>

              {branch.phone && (
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <Phone className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Phone</p>
                    <a href={`tel:${branch.phone}`} className="text-primary ">
                      {branch.phone}
                    </a>
                  </div>
                </div>
              )}

              {branch.email && (
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <Mail className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Email</p>
                    <a
                      href={`mailto:${branch.email}`}
                      className="text-primary "
                    >
                      {branch.email}
                    </a>
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Location
              </h2>

              {branch.address && (
                <div className="flex items-start space-x-3">
                  <div className="flex-shrink-0">
                    <MapPin className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">Address</p>
                    <p className="text-gray-600 leading-relaxed">
                      {branch.address}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="flex flex-col sm:flex-row gap-4 justify-center w-full">
              {branch.phone && (
                <Link
                  href={`tel:${branch.phone}`}
                  className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary  focus:outline-none focus:ring-2 focus:ring-offset-2 w-full hover:bg-primary-hover"
                >
                  <Phone className="w-5 h-5 mr-2" />
                  Call Now
                </Link>
              )}

              {branch.address && (
                <Link
                  href={`https://maps.google.com/?q=${encodeURIComponent(
                    branch.address
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-full items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-offset-2 "
                >
                  <MapPin className="w-5 h-5 mr-2" />
                  Get Directions
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
