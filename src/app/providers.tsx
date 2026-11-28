import { PropsWithChildren } from "react";
import { ThemeProvider } from "../components/providers/theme-provider";
import { Toaster } from "@/components/ui/toast";
import { ScreenLoaderProvider } from "@/components/providers/screen-loader-provider";

export default function RootProvider({ children }: PropsWithChildren) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <ScreenLoaderProvider>{children}</ScreenLoaderProvider>
      <Toaster />
    </ThemeProvider>
  );
}
