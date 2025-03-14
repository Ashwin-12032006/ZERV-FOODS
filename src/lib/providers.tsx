"use client";

import { WebsiteConfigProvider } from "@/context/webconfig-context";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(() => new QueryClient());

  return (
    <QueryClientProvider client={queryClient}>
      <WebsiteConfigProvider>{children}</WebsiteConfigProvider>
    </QueryClientProvider>
  );
}
