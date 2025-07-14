import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Copy, Check } from "lucide-react";
import { useCallback, useState } from "react";

export const CopyTextButton = ({ text }: { text: string }) => {
  const [didCopy, setDidCopy] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setDidCopy(true);
      // reset the “Copied!” message after a moment
      setTimeout(() => setDidCopy(false), 1500);
    } catch (err) {
      console.error("Failed to copy!", err);
    }
  }, [text]);

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button variant="ghost" onClick={handleCopy}>
          {didCopy ? <Check onClick={handleCopy} /> : <Copy />}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        <p>{didCopy ? "Copied!" : "Copy"}</p>
      </TooltipContent>
    </Tooltip>
  );
};
