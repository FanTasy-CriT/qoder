import type React from "react";
import { Toaster } from "sonner";
import { ComponentProvider } from "@/providers/component";
import { WebSearchOutput } from "@/providers/web-search-output";

export const ChatBody = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      <Toaster position="top-center" richColors />
      <ComponentProvider>
        <WebSearchOutput>{children}</WebSearchOutput>
      </ComponentProvider>
    </>
  );
};
