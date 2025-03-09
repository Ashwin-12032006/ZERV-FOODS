"use client";

import React from "react";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

interface WebsiteConfig {
  theme: {
    logo: string;
    primaryColor: string;
    secondaryColor: string;
  };
  socialProfiles: {
    twitter: string;
    instagram: string;
    youTube: string;
  };
}

interface ApiResponse {
  data: WebsiteConfig;
}

const Footer = () => {
  const { data } = useQuery<ApiResponse>({
    queryKey: ["websiteConfig"],
    queryFn: async () => {
      const response = await fetch(
        "https://dev.ohanadashboard.com/api/ohana-menu-service/website-config"
      );
      if (!response.ok) {
        throw new Error("Network response was not ok");
      }
      return response.json();
    },
  });

  const logo = data?.data?.theme?.logo;
  const socialProfiles = data?.data?.socialProfiles;

  return (
    <footer className="flex flex-col justify-center items-center max-w-screen-2xl mx-auto rounded-t-lg bg-primary min-h-20">
      <div className="flex flex-col md:flex-row justify-between items-center gap-8 w-full px-8 py-2">
        {logo ? (
          <img src={logo} alt="logo" className="h-[50px] object-contain" />
        ) : (
          <div className="w-[70px] h-[50px] bg-zinc-300 rounded-lg" />
        )}

        <span className="text-white">
          Privacy Policy | Terms of Service | © 2024 ABC | All Rights Reserved
        </span>

        <div className="flex items-center gap-2 text-white">
          {socialProfiles?.twitter && (
            <a
              href={socialProfiles.twitter}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Twitter className="hover:opacity-80 transition-opacity" />
            </a>
          )}
          {socialProfiles?.instagram && (
            <a
              href={socialProfiles.instagram}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Instagram className="hover:opacity-80 transition-opacity" />
            </a>
          )}
          {socialProfiles?.youTube && (
            <a
              href={socialProfiles.youTube}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Youtube className="hover:opacity-80 transition-opacity" />
            </a>
          )}
        </div>
      </div>
    </footer>
  );
};

export default Footer;
