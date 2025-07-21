import { useEffect, useMemo, useRef } from "react";
import { MessageComponentRender } from "@/utils/message-component-render";
import { ToolCallGroup } from "./tool-call-group";
import type {
  Message,
  MessageOutputFunctionCallType,
  MessageOutputFunctionCallOutputType,
} from "@/types/models";

import {
  useListMessages,
  type ListMessagesResponse,
} from "../api/list-messages";

import { WebSearchToolCallContent } from "./web-search-tool-call-content";
import type {
  FunctionCall,
  FunctionCallNames,
} from "@/types/chat-types/common";
import { SaveArtifactToolCallContent } from "./save-artifact-tool-call-content";
import { SearchArtifactToolCallContent } from "./search-artifact-tool-call-content";
export type Bucket<T> = {
  grouped: boolean;
  /**
   * For grouped runs this will be the function name;
   * for singletons it’ll be the event’s own type
   */
  // type: "web_search" | "save_artifact" | "search_artifacts" | "message" | null;
  type: FunctionCallNames | null;
  items: T[];
};

function groupToolCalls(messages?: ListMessagesResponse[]) {
  if (!messages) return [];

  // Output
  const out: Bucket<ListMessagesResponse>[] = [];
  let buffer: ListMessagesResponse[] = [];
  let bufferType: FunctionCallNames | null = null;

  const flushBuffer = () => {
    if (buffer.length && bufferType) {
      out.push({
        grouped: true,
        type: bufferType,
        items: buffer,
      });
      buffer = [];
      bufferType = null;
    }
  };

  messages.forEach((msg) => {
    // we group function calls together
    const isFnCall = msg.output?.type === "function_call";
    // get function call name if it's a function call
    const fnCallName = isFnCall
      ? (msg.output?.name as FunctionCallNames)
      : null;
    // if it's a function_call_output, we also need to group them with function_call
    const isFnCallOutput = msg.output?.type === "function_call_output";

    if (
      (isFnCall &&
        ["web_search", "save_artifact", "search_artifacts"].includes(
          fnCallName!
        )) ||
      (isFnCallOutput && bufferType !== null)
    ) {
      // if fnCallName starts a new group of a different kind, flush old first
      const thisType: FunctionCallNames = isFnCall ? fnCallName! : bufferType!;
      if (bufferType && bufferType !== thisType) {
        flushBuffer();
      }

      bufferType = thisType;
      buffer.push(msg);
      return;
    }

    // otherwise, it’s a standalone item: first flush any run in flight
    flushBuffer();
    const output = msg.output as unknown as FunctionCall;
    out.push({
      grouped: false,
      // for singletons just label null
      type: output?.name ?? null,
      items: [msg],
    });
  });

  // flush any trailing group
  flushBuffer();

  return out;
}

const SearchGroupComponent = ({
  type,
  items,
}: {
  type: "web_search" | "save_artifact" | "search_artifacts" | null;
  items: ListMessagesResponse[];
}) => {
  if (type === "web_search") {
    return <WebSearchToolCallContent queries={items} />;
  }

  if (type === "save_artifact") {
    return <SaveArtifactToolCallContent queries={items} />;
  }

  if (type === "search_artifacts") {
    return <SearchArtifactToolCallContent queries={items} />;
  }
};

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

  const groupedMessages = useMemo(() => groupToolCalls(messages), [messages]);

  useEffect(() => {
    hasInitiallyScrolled.current = false;
  }, [sessionId]);

  useEffect(() => {
    if (messages?.length && !hasInitiallyScrolled.current) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
      hasInitiallyScrolled.current = true;
    }
  }, [messages, groupedMessages]);

  if (!messages) return;

  const groupedMessages = messages ? groupMessages(messages) : [];

  return (
    <div className="flex-1 overflow-auto">
      {groupedMessages?.map((gm, i) =>
        gm.grouped ? (
          <SearchGroupComponent key={i} type={gm.type} items={gm.items} />
        ) : (
          <MessageComponentRender key={i} message={gm.items[0]} />
        )
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};
