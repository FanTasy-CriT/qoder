import { DropdownMenuItem } from "@/components/ui/dropdown-menu";
// import { GalleryVerticalEnd } from "lucide-react";

// import { cva } from "class-variance-authority";
// const variants = cva("", {
//   variants: {
//     selected: {
//       true: "",
//       false: "",
//     }
//   },
// })

export const AccountDropdownMenuItem = ({
  name,
  description,
  handleClick,
}: {
  name: string;
  description: string;
  handleClick: () => void;
}) => {
  return (
    <DropdownMenuItem onClick={handleClick}>
      <div className="flex flex-col gap-0.5 leading-none py-2">
        <span className="font-medium">{name}</span>
        <span className="text-xs text-muted-foreground">{description}</span>
      </div>
    </DropdownMenuItem>
  );
};
