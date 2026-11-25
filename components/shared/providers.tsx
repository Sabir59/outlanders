"use client";

import { QueryClientProvider } from "@tanstack/react-query";
import { ThemeProvider } from "next-themes";
import { Direction } from "radix-ui";
import { getQueryClient } from "@/lib/query-client";

type ProvidersProps = {
  dir: "ltr" | "rtl";
  children: React.ReactNode;
};

/** Every app-wide provider, in one place. */
export function Providers({ dir, children }: ProvidersProps) {
  const queryClient = getQueryClient();

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
        <Direction.Provider dir={dir}>{children}</Direction.Provider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}
