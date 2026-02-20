import React, { createContext, useContext, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { IWebsiteConfigContextType } from "@/interfaces/webconfig.interface";
import { WebConfigService } from "@/services/webconfig.service";
import { useFavicon } from "@/hooks/use-favicon";
import ErrorPopUp from "@/app/error-popup/ErrorPopUp";


const defaultConfig: IWebsiteConfigContextType["config"] = {
  heroSections: [],
  storySections: [],
  theme: {
    primary: "#2a635c",
    secondary: "#b13515",
    logo: "",
    logoUrl: "",
    logoRadius: "0px",
    type: "Template-1",
  },
  socialProfiles: {
    facebook: "",
    twitter: "",
    instagram: "",
    youTube: "",
  },
  restaurantName: "",
  legalEntityName: "",
  contactInfo: {
    phone: "",
    email: ""
  },
  isCateringEnabled: false,
  cateringAbout: {
    heading: "",
    content: "",
    imageName: "",
    cateringCtaButton: false,
    cateringCtaButtonLabel: "",
    cateringRedirectLink: "",
    imageUrl: "",
  },
  cateringGallery: [],
  entranceModal: {
    enabled: false,
    title: "",
    body: "",
    imageName: "",
    startAt: null,
    endAt: null,
    imageUrl: "",
    ctaLabel: "",
    ctaLink: "",
  },
  restaurantId: "",
  configId: "",
};

const adjustColor = (color: string, amount: number) => {
  return '#' + color.replace(/^#/, '').replace(/../g, color => ('0' + Math.min(255, Math.max(0, parseInt(color, 16) + amount)).toString(16)).substr(-2));
}

const hexToRgb = (hex: string) => {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  return result ? {
    r: parseInt(result[1], 16),
    g: parseInt(result[2], 16),
    b: parseInt(result[3], 16)
  } : null;
}

const mixWithWhite = (hex: string, percent: number) => {
  const rgb = hexToRgb(hex);
  if (!rgb) return hex;

  const r = Math.round(rgb.r + (255 - rgb.r) * percent);
  const g = Math.round(rgb.g + (255 - rgb.g) * percent);
  const b = Math.round(rgb.b + (255 - rgb.b) * percent);

  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

const getStoredTheme = () => {
  if (typeof window === "undefined") return defaultConfig.theme;

  const storedTheme = localStorage.getItem("website-theme");
  return storedTheme ? JSON.parse(storedTheme) : defaultConfig.theme;
};

const WebsiteConfigContext = createContext<IWebsiteConfigContextType>({
  config: {
    ...defaultConfig,
    theme: getStoredTheme(),
  },
  isConfigLoaded: false,
  isLoading: true,
  error: null,
});

export function WebsiteConfigProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isConfigLoaded, setIsConfigLoaded] = useState(false);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  useEffect(() => {
    const storedTheme = getStoredTheme();
    const root = document.documentElement;
    root.style.setProperty("--primary", storedTheme.primary);
    root.style.setProperty("--secondary", storedTheme.secondary);

    // Set derived colors
    root.style.setProperty("--primary-hover", adjustColor(storedTheme.primary, -20)); // Darken by 20
    root.style.setProperty("--primary-light", mixWithWhite(storedTheme.primary, 0.9)); // 90% white mix

    if (storedTheme.logo) {
      setLogoUrl(storedTheme.logo);
    }
  }, []);

  useFavicon(logoUrl);

  const { data, isLoading, error } = useQuery({
    queryKey: ["websiteConfig"],
    queryFn: WebConfigService.getWebsiteConfig,
    retry: false,
  });

  useEffect(() => {
    if (data?.data) {
      if (data.data.theme) {
        const newTheme = {
          primary: data.data.theme.primaryColor,
          secondary: data.data.theme.secondaryColor,
          logo: data.data.theme.logoUrl,
          logoRadius: data.data.theme.logoRadius,
          type: data.data.theme.type,
        };

        const storedTheme = getStoredTheme();

        if (
          storedTheme.primary !== newTheme.primary ||
          storedTheme.secondary !== newTheme.secondary ||
          storedTheme.logo !== newTheme.logo ||
          storedTheme.logoRadius !== newTheme.logoRadius ||
          storedTheme.type !== newTheme.type
        ) {
          const root = document.documentElement;
          root.style.setProperty("--primary", newTheme.primary);
          root.style.setProperty("--secondary", newTheme.secondary);

          // Set derived colors
          root.style.setProperty("--primary-hover", adjustColor(newTheme.primary, -20));
          root.style.setProperty("--primary-light", mixWithWhite(newTheme.primary, 0.9));

          localStorage.setItem("website-theme", JSON.stringify(newTheme));

          if (newTheme.logo) {
            setLogoUrl(newTheme.logo);
          }
        }
      }

      setIsConfigLoaded(true);
    }
  }, [data]);

  if (error) {
    return <ErrorPopUp />;
  }

  const configData = data?.data;

  const value = {
    config: {
      heroSections: configData?.section1 || defaultConfig.heroSections,
      storySections: configData?.section2 || defaultConfig.storySections,
      theme: {
        primary: configData?.theme?.primaryColor || defaultConfig.theme.primary,
        secondary:
          configData?.theme?.secondaryColor || defaultConfig.theme.secondary,
        logo: configData?.theme?.logoUrl || defaultConfig.theme.logoUrl,
        logoRadius: configData?.theme?.logoRadius || defaultConfig.theme.logoRadius,
        type: configData?.theme?.type || defaultConfig.theme.type,
      },
      socialProfiles:
        configData?.socialProfiles || defaultConfig.socialProfiles,
      restaurantName: configData?.restaurantName || defaultConfig.restaurantName,
      legalEntityName: configData?.legalEntityName || defaultConfig.legalEntityName,
      contactInfo: configData?.contactInfo || defaultConfig.contactInfo,
      isCateringEnabled: configData?.isCateringEnabled ?? defaultConfig.isCateringEnabled,
      cateringAbout: configData?.cateringAbout || defaultConfig.cateringAbout,
      cateringGallery: configData?.cateringGallery || defaultConfig.cateringGallery,
      entranceModal: configData?.entranceModal || defaultConfig.entranceModal,
      restaurantId: configData?.restaurantId || "",
      configId: configData?.configId || "",
    },
    isConfigLoaded,
    isLoading,
    error: error as Error | null,
  };

  return (
    <WebsiteConfigContext.Provider value={value}>
      {children}
    </WebsiteConfigContext.Provider>
  );
}

export const useWebsiteConfig = () => {
  const context = useContext(WebsiteConfigContext);
  if (context === undefined) {
    throw new Error(
      "useWebsiteConfig must be used within a WebsiteConfigProvider"
    );
  }
  return context;
};

export const useTheme = () => {
  const { config, isConfigLoaded } = useWebsiteConfig();
  return {
    colors: config.theme,
    isThemeLoaded: isConfigLoaded,
  };
};
