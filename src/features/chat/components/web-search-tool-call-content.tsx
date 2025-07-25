import JSON5 from "json5";
import { useMemo, useState, useEffect, useRef } from "react";
import type {
  AgentResponseFunctionCallEventWebSearchArguments,
  AgentResponseFunctionCallWebSearchOutput,
} from "@/types/api";
import { Search, CheckCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Globe } from "lucide-react";
import type { ListOrganizationAccountSessionMessagesResponse } from "../api/list-organization-account-session-messages";
import type {
  MessageOutputFunctionCallOutput,
  MessageOutputFunctionCallWebSearch,
} from "@/types/models";
import { ToolCallAccordion } from "./tool-call-accordion";

export const WebSearchToolCallContent = ({
  queries,
}: {
  queries: ListOrganizationAccountSessionMessagesResponse[];
}) => {
  const [showCheckmark, setShowCheckmark] = useState(false);
  const [isInitialMount, setIsInitialMount] = useState(true);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Better detection: only show checkmark if component mounts empty first, then gets results
  useEffect(() => {
    if (isInitialMount) {
      setIsInitialMount(false);
      // If we mount with results immediately, it's loading existing chat - no animation
      if (queries.length > 0) {
        return;
      }
    } else {
      // After initial mount, if we get results, it's a fresh search completion
      if (queries.length > 0 && !showCheckmark) {
        setShowCheckmark(true);

        // Clear any existing timer
        if (timerRef.current) {
          clearTimeout(timerRef.current);
        }

        // After 2 seconds, hide checkmark
        timerRef.current = setTimeout(() => {
          setShowCheckmark(false);
          timerRef.current = null;
        }, 2000);
      }
    }

    // Cleanup timer on unmount
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
    };
  }, [queries.length, isInitialMount, showCheckmark]);

  // Determine which icon to show
  const getIcon = () => {
    if (showCheckmark) {
      return CheckCircle;
    }
    return Globe;
  };

  const Queries = () => {
    return (
      <div className="ml-3">
        {queries.map((q) => {
          if (q.output?.type !== "function_call") return;
          const d = q.output as MessageOutputFunctionCallWebSearch;
          const args = JSON.parse(
            d.arguments
          ) as AgentResponseFunctionCallEventWebSearchArguments;
          return (
            <Badge className="mr-1 mt-1" key={q.id} variant="secondary">
              <Search />
              {args.search_term}
            </Badge>
          );
        })}
      </div>
    );
  };

  const QueryResponse = () => {
    const [showAll, setShowAll] = useState(false);

    const results = useMemo(() => {
      // guard against null/undefined
      if (!queries?.length) return [];

      return queries.flatMap((q) => {
        if (q.output?.type !== "function_call_output") return [];
        const d = q.output as unknown as MessageOutputFunctionCallOutput;
        const payload = JSON5.parse(
          d.output
        ) as AgentResponseFunctionCallWebSearchOutput;
        if ("error" in payload) {
          return [];
        }
        return payload.results;
      });
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [queries]);

    const toShow = showAll ? results : results.slice(0, 5);

    return (
      <div className="ml-3">
        {toShow.map((r) => {
          return (
            <Badge
              className="mr-1 mt-1 hover:cursor-pointer"
              key={r.url}
              onClick={() =>
                window.open(r.url, "_blank", "noopener,noreferrer")
              }
            >
              {r.title}
            </Badge>
          );
        })}
        {results.length > 5 &&
          (showAll ? (
            <Badge
              className="hover:cursor-pointer"
              onClick={() => setShowAll(false)}
            >
              Show less
            </Badge>
          ) : (
            <Badge
              className="hover:cursor-pointer"
              onClick={() => setShowAll(true)}
            >
              {results.length - 5} more
            </Badge>
          ))}
      </div>
    );
  };

  return (
    <ToolCallAccordion title="Searched the Web" icon={getIcon()}>
      <div className="ml-2 border-l border-gray-600/50">
        <Queries />
        <QueryResponse />
        {/* Subtle green styling only for the icon */}
        {showCheckmark && (
          <style>{`
            .lucide-check-circle {
              color: #22c55e !important;
              animation: subtle-check 0.5s ease-out;
            }
            @keyframes subtle-check {
              0% { transform: scale(0.8); opacity: 0; }
              50% { transform: scale(1.1); }
              100% { transform: scale(1); opacity: 1; }
            }
          `}</style>
        )}
      </div>
    </ToolCallAccordion>
  );
};
