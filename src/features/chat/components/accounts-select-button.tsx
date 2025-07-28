import { getIcon } from "@/utils/vars";
import { ChevronsUpDown, GalleryVerticalEnd } from "lucide-react";

export const AccountSelectButton = ({
  accountName,
  icon,
  accountDescription,
}: {
  accountName: string;
  icon?: string;
  accountDescription?: string;
}) => {
  const WorkspaceIcon = getIcon("workspace");
  return (
    <>
      <div className="bg-sidebar-primary text-sidebar-primary-foreground flex aspect-square size-8 items-center justify-center rounded-lg">
        {icon ? (
          <img src={icon} className="size-4" />
        ) : (
          <WorkspaceIcon className="size-4" />
        )}
      </div>
      <div className="flex flex-col gap-0.5 leading-none">
        <span className="font-medium">{accountName}</span>
        <span className="text-xs text-muted-foreground">
          {accountDescription}
        </span>
      </div>
      <ChevronsUpDown className="ml-auto" />
    </>
  );
};
