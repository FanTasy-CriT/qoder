import type React from "react";
import { cn } from "@/utils/cn";

export const Container = ({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) => {
  return <div className={cn("", className)}>{children}</div>;
};
