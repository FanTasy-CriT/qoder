import React, { useEffect, useRef } from "react";
import { MessageComponentRender } from "@/utils/message-component-render";
import { ToolCallGroup } from "./tool-call-group";
import type {
  Message,
  MessageOutputFunctionCallType,
  MessageOutputFunctionCallOutputType,
} from "@/types/models";

import { useListMessages } from "../api/list-messages";

// Group consecutive function calls together
const groupMessages = (messages: Message[]) => {
  const grouped: Array<Message | Message[]> = [];
  let currentGroup: Message[] = [];

  for (let i = 0; i < messages.length; i++) {
    const message = messages[i];

    if (message.output?.type === "function_call") {
      currentGroup.push(message);
    } else if (message.output?.type === "function_call_output") {
      // Skip function_call_output messages - they don't break the group
      continue;
    } else {
      // Any other message type breaks the group
      if (currentGroup.length > 0) {
        grouped.push(currentGroup);
        currentGroup = [];
      }
      grouped.push(message);
    }
  }

  // Don't forget the last group
  if (currentGroup.length > 0) {
    grouped.push(currentGroup);
  }

  return grouped;
};

export const ChatHistory = ({
  accountId,
  sessionId,
}: {
  accountId: string;
  sessionId: string;
}) => {
  // Fetch past messages from database
  const { data: messages } = useListMessages({
    queryParams: {
      query: {
        account_id: accountId,
        session_id: sessionId,
      },
    },
  });

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const hasInitiallyScrolled = useRef(false);

  useEffect(() => {
    hasInitiallyScrolled.current = false;
  }, [sessionId]);

  useEffect(() => {
    if (messages?.length && !hasInitiallyScrolled.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      hasInitiallyScrolled.current = true;
    }
  }, [messages]);

  const groupedMessages = messages ? groupMessages(messages) : [];

  return (
    <>
      {hasInitiallyScrolled.current && (
        <>
          {groupedMessages.map((item, i) => (
            <div
              key={i}
              className={i < groupedMessages.length - 1 ? "mb-5" : ""}
            >
              {Array.isArray(item) ? (
                // Group of tool calls
                <ToolCallGroup
                  toolCalls={item.map((message) => {
                    const data =
                      message.output as MessageOutputFunctionCallType;

                    // Find the corresponding result message
                    const resultMessage = messages?.find(
                      (msg) =>
                        msg.output?.type === "function_call_output" &&
                        (msg.output as MessageOutputFunctionCallOutputType)
                          .call_id === data.call_id
                    );

                    const resultData =
                      resultMessage?.output as MessageOutputFunctionCallOutputType;

                    return {
                      toolName: data.name,
                      arguments: data.arguments,
                      result: resultData?.output,
                      isLoading: false,
                    };
                  })}
                />
              ) : (
                // Single message
                <MessageComponentRender
                  message={item}
                  messages={messages || []}
                />
              )}
            </div>
          ))}
          <div ref={messagesEndRef} />
        </>
      )}
    </>
  );
};
