import React from "react";
import type { ListOrganizationAccountSessionMessagesResponse } from "../api/list-organization-account-session-messages";
import type {
  FunctionCall,
  SaveArtifactArguments,
} from "@/types/chat-types/common";
import { Paragraph } from "./paragraph";
import { Separator } from "@/components/ui/separator";
import { ToolCallAccordion } from "./tool-call-accordion";
import { Save } from "lucide-react";

export const SaveArtifactToolCallContent = ({
  queries,
}: {
  queries: ListOrganizationAccountSessionMessagesResponse[];
}) => {
  const ArtifactFunctionCall = () => {
    return (
      <>
        {queries.map((q) => {
          if (q.output?.type !== "function_call") return;
          const d = q.output as FunctionCall;
          const args = JSON.parse(d.arguments) as SaveArtifactArguments;
          return (
            <React.Fragment key={q.id}>
              <p className="font-bold">{args.title}</p>
              <Separator className="my-2" />
              <Paragraph text={args.body} />
            </React.Fragment>
          );
        })}
      </>
    );
  };

  return (
    <ToolCallAccordion title="Saved to Memories" icon={Save}>
      <div className="ml-2 border-l border-gray-600/50">
        <div className="ml-4 mt-2">
          <ArtifactFunctionCall />
        </div>
      </div>
    </ToolCallAccordion>
  );
};
