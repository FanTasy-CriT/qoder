import React from "react";
import { v4 as uuid } from "uuid";
import type {
  AgentResponseFunctionCallEvent,
  EventDataType,
} from "@/types/api";
import type { IComponent } from "./dynamic-rendering/service";
import type { AttachmentMetadata } from "@/types/models";
import { FunctionToolCallAccordion } from "@/features/chat/components/function-tool-call-accordion";
import { ChatBubble } from "@/features/chat/components/chat-bubble";
import { ToolCallIndicatorBadge } from "@/features/chat/components/tool-call-indicator-badge";

type HandlerResult = {
  message: React.ReactNode | null;
  event: IComponent | null;
};

export const components = (
  which: "message" | "event",
  eventType: EventDataType,
  args: {
    [key: string]: unknown;
  }
): IComponent | React.ReactNode | null => {
  // map each eventType to a function returning both variants
  const map: Record<EventDataType, () => HandlerResult> = {
    web_search_call: () => {
      const text = "Search the web";
      const badge = <ToolCallIndicatorBadge text={text} />;
      return {
        event: { type: "Container", data: { id: "placeholder", items: [] } },
        message: badge,
      };
    },
    file_search_call: () => {
      const text = "Search through files";
      const badge = <ToolCallIndicatorBadge text={text} />;
      return {
        event: { type: "Container", data: { id: "placeholder", items: [] } },
        message: badge,
      };
    },
    function_call: () => {
      const data = args as AgentResponseFunctionCallEvent;
      const extractedArgs = JSON.parse(data.arguments) as {
        artifact_type: string;
        title: string;
        body: string;
      };

      return {
        message: (
          <FunctionToolCallAccordion
            title={`${extractedArgs.artifact_type} | ${extractedArgs.title}`}
          >
            <p>{extractedArgs.body}</p>
          </FunctionToolCallAccordion>
        ),
        event: {
          type: "FunctionToolCallAccordion",
          data: {
            id: uuid(),
            title: `${extractedArgs.artifact_type} | ${extractedArgs.title}`,
            items: [
              {
                type: "Paragraph",
                data: {
                  id: uuid(),
                  text: extractedArgs.body,
                },
              },
            ],
          },
        },
      };
    },
    agent_switch: () => {
      return {
        message: null,
        event: {
          type: "ChatLoading",
          data: {
            id: uuid(),
          },
        },
      };
    },
    token: () => {
      const data = args as {
        tokens: string;
      };
      return {
        message: null,
        event: {
          type: "ChatBubble",
          data: {
            id: uuid(),
            content: data.tokens,
            isUser: false,
            isStreaming: true,
          },
        },
      };
    },
    message: () => {
      const data = args as {
        content: string;
        isUser: boolean;
        attachments: AttachmentMetadata[];
      };
      return {
        message: <ChatBubble {...data} />,
        event: null,
      };
    },
    done: () => {
      return {
        message: null,
        event: null,
      };
    },
    handoff: () => {
      return {
        message: null,
        event: null,
      };
    },
    function_call_output: () => {
      return {
        message: null,
        event: null,
      };
    },
    error: () => {
      return {
        message: null,
        event: null,
      };
    },
  };

  const handler = map[eventType];
  // no matching eventType
  if (!handler) return null;
  return handler()[which];
};
