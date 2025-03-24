"use client";

import React from "react";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";
import { useWebsiteConfig } from "@/context/webconfig-context";
import Link from "next/link";

const Footer = () => {
  const { config, isLoading } = useWebsiteConfig();
  const logo = config.theme.logo;
  const socialProfiles = config.socialProfiles;

  return (
    <footer className="flex flex-col justify-center items-center max-w-screen-2xl mx-auto rounded-t-lg bg-primary min-h-20">
      <div className="flex flex-col md:flex-row justify-between items-center gap-8 w-full px-8 py-4">
        {logo ? (
          <img src={logo} alt="logo" className="h-[50px] object-contain" />
        ) : (
          <div className="w-[70px] h-[50px] bg-zinc-300 rounded-lg" />
        )}

        <span className="text-white">
          Privacy Policy | Terms of Service | All Rights Reserved
        </span>

        <div className="flex items-center gap-2 text-white">
          {socialProfiles?.twitter && (
            <a
              href={socialProfiles.twitter}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Twitter"
            >
              <Twitter className="hover:opacity-80 transition-opacity" />
            </a>
          )}
          {socialProfiles?.instagram && (
            <a
              href={socialProfiles.instagram}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Instagram"
            >
              <Instagram className="hover:opacity-80 transition-opacity" />
            </a>
          )}
          {socialProfiles?.youTube && (
            <a
              href={socialProfiles.youTube}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="YouTube"
            >
              <Youtube className="hover:opacity-80 transition-opacity" />
            </a>
          )}
          {socialProfiles?.facebook && (
            <a
              href={socialProfiles.facebook}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Facebook"
            >
              <Facebook className="hover:opacity-80 transition-opacity" />
            </a>
          )}
        </div>
      </div>
      <div className="bg-primary w-full flex justify-center font-montserrat font-medium text-zinc-50 text-xs py-1">
        Powered by&nbsp;
        <Link
          href="https://www.pickohana.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline"
        >
          Ohana
        </Link>
      </div>
    </footer>
  );
};

export default Footer;
