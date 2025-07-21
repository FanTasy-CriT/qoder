import type React from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { type LucideIcon } from "lucide-react";

export const ToolCallAccordion = ({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: LucideIcon;
  children: React.ReactNode;
}) => {
  return (
    <Accordion
      type="single"
      collapsible
      className="w-full"
      defaultValue="item-1"
    >
      <AccordionItem value="item-1">
        <AccordionTrigger className="hover:cursor-pointer">
          <div className="flex items-center gap-2">
            {Icon && <Icon className="h-4 w-4" />} {title}
          </div>
        </AccordionTrigger>
        <AccordionContent className="flex flex-col gap-4 text-balance">
          {children}
        </AccordionContent>
      </AccordionItem>
    </Accordion>
  );
};
