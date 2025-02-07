import { sampleLogo } from "@/assets/pngs";
import React from "react";
import { Facebook, Instagram, Twitter, Youtube } from "lucide-react";

const Footer = () => {
  return (
    <footer className="flex flex-col justify-center items-center max-w-screen-2xl mx-auto rounded-t-lg bg-primary min-h-20">
      <div className="flex flex-col md:flex-row justify-between items-center gap-8 w-full px-8 py-2">
        <img src={sampleLogo.src} alt="sample-logo" />
        <span className="text-white">
          Privacy Policy | Terms of Service | © 2024 ABC | All Rights Reserved
        </span>
        <div className="flex items-center gap-2 text-white">
          <Twitter />
          <Facebook />
          <Instagram />
          <Youtube />
        </div>
      </div>
    </footer>
  );
};

export default Footer;
