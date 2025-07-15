import { useState } from "react";
import { ChevronDown, ChevronRight, Wrench } from "lucide-react";
import { ToolCallWithResult } from "./tool-call-with-result";

interface ToolCall {
  toolName: string;
  arguments: string;
  result?: string;
  isLoading?: boolean;
}

interface ToolCallGroupProps {
  toolCalls: ToolCall[];
}

export const ToolCallGroup = ({ toolCalls }: ToolCallGroupProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  // If only one tool call, render it directly
  if (toolCalls.length === 1) {
    return (
      <ToolCallWithResult
        toolName={toolCalls[0].toolName}
        arguments={toolCalls[0].arguments}
        result={toolCalls[0].result}
        isLoading={toolCalls[0].isLoading}
      />
    );
  }

  // If multiple tool calls, group them
  const completedCount = toolCalls.filter((call) => call.result).length;
  const runningCount = toolCalls.filter((call) => call.isLoading).length;

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 my-1 text-sm">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-center gap-2 text-gray-700 hover:text-gray-900 transition-colors w-full"
      >
        <Wrench className="w-3 h-3 text-gray-500" />
        <span className="font-medium">
          {toolCalls.length} tool call{toolCalls.length > 1 ? "s" : ""}
        </span>
        <span className="text-xs text-gray-500 ml-auto">
          {completedCount > 0 && `${completedCount} completed`}
          {runningCount > 0 && `${runningCount} running`}
        </span>
        {isExpanded ? (
          <ChevronDown className="w-3 h-3 text-gray-400" />
        ) : (
          <ChevronRight className="w-3 h-3 text-gray-400" />
        )}
      </button>

      {isExpanded && (
        <div className="mt-3 border-t border-gray-200 pt-3">
          <div className="flex flex-wrap gap-2">
            {toolCalls.map((toolCall, index) => (
              <ToolCallWithResult
                key={index}
                toolName={toolCall.toolName}
                arguments={toolCall.arguments}
                result={toolCall.result}
                isLoading={toolCall.isLoading}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
