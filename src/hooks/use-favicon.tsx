"use client";

import { useEffect } from "react";

export const useFavicon = (faviconUrl: string | null | undefined) => {
  useEffect(() => {
    if (!faviconUrl) return;

    let link: HTMLLinkElement | null =
      document.querySelector("link[rel*='icon']");

    if (!link) {
      link = document.createElement("link");
      link.rel = "icon";
      document.head.appendChild(link);
    }

    link.href = faviconUrl;

    let appleTouchIcon: HTMLLinkElement | null = document.querySelector(
      "link[rel='apple-touch-icon']"
    );
    if (!appleTouchIcon) {
      appleTouchIcon = document.createElement("link");
      appleTouchIcon.rel = "apple-touch-icon";
      document.head.appendChild(appleTouchIcon);
    }
    appleTouchIcon.href = faviconUrl;

    return () => {
      link.href = "/favicon.ico";
    };
  }, [faviconUrl]);
};
