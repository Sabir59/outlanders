"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { Direction } from "radix-ui";
import { BagProvider } from "@/context/BagContext";
import { getQueryClient } from "@/lib/query-client";

type ProvidersProps = {
  dir: "ltr" | "rtl";
  children: React.ReactNode;
};

/** Every app-wide provider, in one place. Light only: no theme provider until the design has a dark theme. */
export function Providers({ dir, children }: ProvidersProps) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <Direction.Provider dir={dir}>
        <BagProvider>{children}</BagProvider>
      </Direction.Provider>
    </QueryClientProvider>
  );
}
