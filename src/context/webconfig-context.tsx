import React, { createContext, useContext, useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { IWebsiteConfigContextType } from "@/interfaces/webconfig.interface";
import { WebConfigService } from "@/services/webconfig.service";

const defaultConfig: IWebsiteConfigContextType["config"] = {
  heroSections: [],
  storySection: {
    imageUrl: "",
    heading: "",
    content: "",
  },
  theme: {
    primary: "#2a635c",
    secondary: "#b13515",
    logo: "",
  },
  socialProfiles: {
    facebook: "",
    twitter: "",
    instagram: "",
    youTube: "",
  },
};

const WebsiteConfigContext = createContext<IWebsiteConfigContextType>({
  config: defaultConfig,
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

  const { data, isLoading, error } = useQuery({
    queryKey: ["websiteConfig"],
    queryFn: WebConfigService.getWebsiteConfig,
  });

  useEffect(() => {
    if (data?.data?.theme) {
      const root = document.documentElement;
      root.style.setProperty("--primary", data.data.theme.primaryColor);
      root.style.setProperty("--secondary", data.data.theme.secondaryColor);
      setIsConfigLoaded(true);
    }
  }, [data]);

  const configData = data?.data;

  const value = {
    config: {
      heroSections: configData?.section1 || defaultConfig.heroSections,
      storySection: configData?.section2 || defaultConfig.storySection,
      theme: {
        primary: configData?.theme?.primaryColor || defaultConfig.theme.primary,
        secondary:
          configData?.theme?.secondaryColor || defaultConfig.theme.secondary,
        logo: configData?.theme?.logo || defaultConfig.theme.logo,
      },
      socialProfiles:
        configData?.socialProfiles || defaultConfig.socialProfiles,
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
