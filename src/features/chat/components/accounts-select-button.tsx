import { getIcon } from "@/utils/vars";
import { ChevronsUpDown } from "lucide-react";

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
      <div className="flex aspect-square size-8 items-center justify-center rounded-lg">
        {icon ? (
          <img src={icon} className="size-4" />
        ) : (
          <WorkspaceIcon className="size-4" color="#0d9488" />
        )}
      </div>
      <div className="flex flex-col gap-0.5 leading-none min-w-0">
        <span className="font-medium truncate max-w-[120px] sm:max-w-none">{accountName}</span>
        <span className="text-xs text-muted-foreground truncate max-w-[120px] sm:max-w-none">
          {accountDescription}
        </span>
      </div>
      <ChevronsUpDown className="ml-auto" />
    </>
  );
};