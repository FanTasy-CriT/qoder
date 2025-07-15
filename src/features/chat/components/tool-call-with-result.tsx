import { useState } from "react";
import { ChevronDown, ChevronRight, Wrench, Check } from "lucide-react";
import { cn } from "@/utils/cn";

interface ToolCallWithResultProps {
  toolName: string;
  arguments: string;
  result?: string;
  isLoading?: boolean;
}

export const ToolCallWithResult = ({
  toolName,
  arguments: toolArguments,
  result,
  isLoading = false,
}: ToolCallWithResultProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // Parse arguments safely
  let parsedArgs;
  try {
    parsedArgs = JSON.parse(toolArguments);
  } catch (error) {
    parsedArgs = { raw: toolArguments };
  }

  // Parse result safely
  let parsedResult;
  let resultText = "";
  if (result) {
    try {
      parsedResult = JSON.parse(result);
      // Check if it's the expected format with type and text
      if (parsedResult.type === "text" && parsedResult.text) {
        resultText = parsedResult.text;
      } else if (typeof parsedResult === "string") {
        resultText = parsedResult;
      } else {
        resultText = JSON.stringify(parsedResult, null, 2);
      }
    } catch (error) {
      resultText = result;
    }
  }

  // Format arguments for display
  const formatArguments = (args: any) => {
    if (typeof args === "object" && args !== null) {
      return Object.entries(args).map(([key, value]) => (
        <div key={key} className="flex items-center gap-2 text-xs">
          <span className="font-medium text-gray-500">{key}:</span>
          <span className="text-gray-700">
            {typeof value === "string" ? `"${value}"` : JSON.stringify(value)}
          </span>
        </div>
      ));
    }
    return <span className="text-xs text-gray-500">{String(args)}</span>;
  };

  return (
    <div className="inline-block bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 my-1 text-sm">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-gray-700 hover:text-gray-900 transition-colors"
      >
        <Wrench className="w-3 h-3 text-gray-500" />
        <span className="font-medium">{toolName}</span>
        {result && <Check className="w-3 h-3 text-green-600" />}
        {isLoading && (
          <div className="w-3 h-3 border border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
        )}
        {isExpanded ? (
          <ChevronDown className="w-3 h-3 text-gray-400" />
        ) : (
          <ChevronRight className="w-3 h-3 text-gray-400" />
        )}
      </button>

      {isExpanded && (
        <div className="mt-3 space-y-3 border-t border-gray-200 pt-3">
          {/* Arguments */}
          <div>
            <div className="text-xs font-medium text-gray-600 mb-1">Input</div>
            <div className="space-y-1 bg-white border border-gray-200 rounded p-2">
              {formatArguments(parsedArgs)}
            </div>
          </div>

          {/* Result */}
          {(result || isLoading) && (
            <div>
              <div className="text-xs font-medium text-gray-600 mb-1">
                Result
              </div>
              {isLoading ? (
                <div className="flex items-center gap-2 text-gray-500 text-xs">
                  <div className="w-3 h-3 border border-gray-300 border-t-gray-600 rounded-full animate-spin"></div>
                  <span>Running...</span>
                </div>
              ) : (
                <div className="bg-white border border-gray-200 rounded p-2 text-xs">
                  {/* Try to detect if it's JSON and format it */}
                  {(() => {
                    try {
                      const jsonData = JSON.parse(result!);
                      if (typeof jsonData === "object" && jsonData !== null) {
                        return (
                          <pre className="text-xs text-gray-700 whitespace-pre-wrap overflow-x-auto">
                            {JSON.stringify(jsonData, null, 2)}
                          </pre>
                        );
                      }
                    } catch (error) {
                      // Not JSON, display as text
                    }
                    return (
                      <div className="text-xs text-gray-700 whitespace-pre-wrap">
                        {resultText}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
