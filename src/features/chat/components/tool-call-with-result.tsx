import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, CheckCircle } from "lucide-react";

interface ToolCallWithResultProps {
  toolName: string;
  arguments: string;
  result?: string;
  isLoading?: boolean;
}

export const ToolCallWithResult = ({
  toolName,
  arguments: args,
  result,
  isLoading = false,
}: ToolCallWithResultProps) => {
  return (
    <Card className="p-4 my-2 bg-gray-50 border-gray-200">
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0 mt-1">
          {isLoading ? (
            <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />
          ) : (
            <CheckCircle className="w-4 h-4 text-green-500" />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="outline" className="text-xs">
              {toolName}
            </Badge>
          </div>

          <div className="space-y-3">
            <div>
              <p className="text-sm font-medium text-gray-700 mb-1">
                Arguments:
              </p>
              <pre className="text-xs bg-white p-2 rounded border overflow-x-auto">
                {args}
              </pre>
            </div>

            {result && (
              <div>
                <p className="text-sm font-medium text-gray-700 mb-1">
                  Result:
                </p>
                <pre className="text-xs bg-white p-2 rounded border overflow-x-auto">
                  {result}
                </pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};
