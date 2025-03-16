"use client";

import { WebsiteConfigProvider } from "@/context/webconfig-context";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import React from "react";
import { Provider } from "react-redux";
import { PersistGate } from "redux-persist/integration/react";
import { store, persistor } from "@/store/store";

export default function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = React.useState(() => new QueryClient());

  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <QueryClientProvider client={queryClient}>
          <WebsiteConfigProvider>{children}</WebsiteConfigProvider>
        </QueryClientProvider>
      </PersistGate>
    </Provider>
  );
}
