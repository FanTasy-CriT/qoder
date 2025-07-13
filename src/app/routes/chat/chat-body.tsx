import type React from "react";
import { Toaster } from "sonner";
import { ComponentProvider } from "@/providers/component";

export const ChatBody = ({ children }: { children: React.ReactNode }) => {
  return (
    <>
      <Toaster position="top-center" richColors />
      <ComponentProvider>{children}</ComponentProvider>
    </>
  );
};
