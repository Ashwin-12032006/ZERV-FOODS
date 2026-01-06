import { NextRequest, NextResponse } from "next/server";
import { SitemapService } from "@/services/sitemap.service";

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  try {
    const host = request.headers.get("host");
    const protocol = request.headers.get("x-forwarded-proto") || "https";

    if (!host) {
      return new NextResponse("Host header not found", { status: 400 });
    }
    console.log(`Generating sitemap for: ${protocol}://${host}`);
    const urls = await SitemapService.generateSitemapUrls(host, protocol);

    const xmlContent = SitemapService.generateXmlSitemap(urls);

    return new NextResponse(xmlContent, {
      status: 200,
      headers: {
        "Content-Type": "application/xml",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
      },
    });
  } catch (error) {
    console.error("Error generating sitemap:", error);

    return new NextResponse(
      `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${
      request.headers.get("x-forwarded-proto") || "https"
    }://${request.headers.get("host")}</loc>
    <lastmod>${new Date().toISOString()}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`,
      {
        status: 200,
        headers: {
          "Content-Type": "application/xml",
        },
      }
    );
  }
}
