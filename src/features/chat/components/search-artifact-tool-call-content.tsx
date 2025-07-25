import JSON5 from "json5";
import { SearchIcon } from "lucide-react";
import type { ListOrganizationAccountSessionMessagesResponse } from "../api/list-organization-account-session-messages";
import type {
  FunctionCall,
  FunctionCallOutput,
  SearchArtifactArguments,
  SearchArtifactOutput,
} from "@/types/chat-types/common";
import React, { useEffect, useState } from "react";
import { ToolCallAccordion } from "./tool-call-accordion";

export const SearchArtifactToolCallContent = ({
  queries,
}: {
  queries: ListOrganizationAccountSessionMessagesResponse[];
}) => {
  const [title, setTitle] = useState("Searched in Memories");

  useEffect(() => {
    queries.map((q) => {
      if (q.output?.type !== "function_call") return;
      const d = q.output as FunctionCall;
      const args = JSON5.parse(d.arguments) as SearchArtifactArguments;
      setTitle(`Searched "${args.query}" in Memories`);
    });
  }, [queries]);

  const SearchResults = () => {
    return (
      <>
        {queries.map((q) => {
          if (q.output?.type !== "function_call_output") return;
          const d = q.output as unknown as FunctionCallOutput;
          const args = JSON5.parse(d.output) as SearchArtifactOutput[];
          return (
            <React.Fragment key={q.id}>
              <p>
                {args.length} result{args.length <= 1 ? "" : "s"} found
              </p>
              {/* {args.map((a) => {
              return <p>{a.title}</p>;
            })} */}
            </React.Fragment>
          );
        })}
      </>
    );
  };

  return (
    <ToolCallAccordion title={title} icon={SearchIcon}>
      <div className="ml-2 border-l border-gray-600/50">
        <div className="ml-4 mt-2">
          <SearchResults />
        </div>
      </div>
    </ToolCallAccordion>
  );
};
