import { Badge } from "@/components/ui/badge";
import type { LucideIcon } from "lucide-react";

export type ToolCallIndicatorBadgeType = {
  icon?: LucideIcon;
  text: string;
};

export const ToolCallIndicatorBadge = ({
  text,
  icon: Icon,
}: ToolCallIndicatorBadgeType) => {
  return (
    <Badge className="transition-all duration-300 animate-in fade-in-0 flex items-center gap-2">
      {Icon && <Icon size={14} />}
      {text}
    </Badge>
  );
};
