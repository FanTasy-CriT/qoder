import JSON5 from "json5";
import { useMemo, useState } from "react";
import type {
  AgentResponseFunctionCallEventWebSearchArguments,
  AgentResponseFunctionCallWebSearchOutput,
} from "@/types/api";
import { Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Globe } from "lucide-react";
import type { ListMessagesResponse } from "../api/list-messages";
import type {
  MessageOutputFunctionCallOutput,
  MessageOutputFunctionCallWebSearch,
} from "@/types/models";
import { ToolCallAccordion } from "./tool-call-accordion";

export const WebSearchToolCallContent = ({
  queries,
}: {
  queries: ListMessagesResponse[];
}) => {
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
    <ToolCallAccordion title="Searched the Web" icon={Globe}>
      <div className="ml-2 border-l border-gray-600/50">
        <Queries />
        <QueryResponse />
      </div>
    </ToolCallAccordion>
  );
};
