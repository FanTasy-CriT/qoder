import { v4 as uuid } from "uuid";

import type {
  AgentResponseFunctionCallEvent,
  AgentResponseTokenStreamEvent,
  BaseEventResponse,
} from "@/types/api";
import type { IComponent } from "./dynamic-rendering/service";

type EventComponentRendering = {
  event: BaseEventResponse;
  curComponent: IComponent | null;
};
export const eventComponentRendering = ({
  event,
  curComponent,
}: EventComponentRendering): IComponent | null => {
  const data = event.data;
  if (event.event === "connection_established") {
    return null;
  }
  if (event.event === "agent_response") {
    switch (data.type) {
      case "agent_switch": {
        return {
          type: "ChatLoading",
          data: {
            id: uuid(),
          },
        };
      }
      case "file_search_call": {
        return {
          type: "ToolCallIndicatorBadge",
          data: {
            id: uuid(),
            text: "Searched through files",
          },
        };
      }
      case "token": {
        const tokenData = data as AgentResponseTokenStreamEvent;

        return {
          type: "ChatBubble",
          data: {
            id: uuid(),
            content: (curComponent?.data.content || "") + tokenData.delta,
            isUser: false,
            isStreaming: true,
          },
        };
      }
      case "function_call": {
        const functionCallData = data as AgentResponseFunctionCallEvent;
        const args = JSON.parse(functionCallData.arguments) as {
          artifact_type: string;
          title: string;
          body: string;
        };
        return {
          type: "FunctionToolCallAccordion",
          data: {
            id: uuid(),
            title: `${args.artifact_type} | ${args.title}`,
            items: [
              {
                type: "Paragraph",
                data: {
                  id: uuid(),
                  text: args.body,
                },
              },
            ],
          },
        };
      }
      case "web_search_call": {
        // const data = data as AgentResponseWebSearchCallEvent;
        return {
          type: "ToolCallIndicatorBadge",
          data: {
            id: uuid(),
            text: "Searched the Web",
          },
        };
      }
    }
  }
  return null;
};
