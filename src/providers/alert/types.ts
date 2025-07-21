import type { LucideIcon } from "lucide-react";

export type AlertProviderTypes = {
  title: string;
  description: string;
  show: boolean;
  icon: LucideIcon | null;
  handleShow: (value: boolean) => void;
  handleAlertComponents: (
    title: string,
    description: string,
    icon: LucideIcon
  ) => void;
};
