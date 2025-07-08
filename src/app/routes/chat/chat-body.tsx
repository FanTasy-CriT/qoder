import type React from "react";
import { Toaster } from "sonner";
import { ComponentProvider } from "@/providers/component";

export const ChatBody = ({ children }: { children: React.ReactNode }) => {
  return (
    <main className="flex flex-col gap-5 h-full mt-10">
      <Toaster position="top-center" richColors />
      <ComponentProvider>{children}</ComponentProvider>
    </main>
  );
};
