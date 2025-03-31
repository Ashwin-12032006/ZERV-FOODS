'use client'; 
import { WebConfigService } from "@/services/webconfig.service";
import { useQuery } from "@tanstack/react-query";
import { useEffect } from 'react';

export const DynamicTitle = () => {
  const { data: websiteConfig } = useQuery({
    queryKey: ["websiteConfig"],
    queryFn: WebConfigService.getWebsiteConfig,
    retry: false,
  });

  useEffect(() => {
    const title = websiteConfig?.data?.restaurantName 
      ? `${websiteConfig.data.restaurantName} Admin` 
      : "Admin Dashboard";
    // 
    document.title = title;
  }, [websiteConfig?.data?.restaurantName]);

  return null;
};