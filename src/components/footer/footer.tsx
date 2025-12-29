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
    <footer className="flex flex-col justify-center items-center max-w-screen-2xl mx-auto rounded-t-lg bg-[#EBEBEC] text-black min-h-20">
      <div className="flex flex-col md:flex-row justify-between items-center gap-8 w-full px-8 py-4">
        {logo ? (
          <img src={logo} alt="logo" className="h-[50px] object-contain" />
        ) : (
          <div className="w-[70px] h-[50px] bg-zinc-300 rounded-lg" />
        )}

        <div className="flex flex-col md:flex-row items-center gap-2 text-black text-center">
          <Link 
            href="/privacy-policy" 
            className="hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Privacy Policy
          </Link>
          <span className="hidden md:inline">|</span>
          <Link 
            href="/terms-of-use" 
            className="hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            Terms of Use
          </Link>
          <span className="hidden md:inline">|</span>
          <Link 
            href={""} 
            className="hover:underline"
            target="_blank"
            rel="noopener noreferrer"
          >
            All Rights Reserved
          </Link>
        </div>

        <div className="flex items-center gap-2 text-black">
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
      <div className="bg-white w-full flex justify-center font-montserrat font-semibold text-zinc-900 text-sm py-1">
        Powered by&nbsp;
        <Link
          href="https://zervfoods.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="hover:underline hover:text-blue-700"
        >
          zerv
        </Link>
      </div>
    </footer>
  );
};

export default Footer;
