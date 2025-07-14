import type { ListMessagesResponse } from "@/features/chat/api/list-messages";
import type {
  Message,
  MessageOutputFileSearchCallType,
  MessageOutputFunctionCallType,
  MessageOutputType,
  MessageOutputWebSearchCallType,
} from "@/types/models";
import { v4 as uuid } from "uuid";

export type BuildMessageSchema = {
  isUser: boolean;
  message: string;
  outputType?: MessageOutputType;
  newAttachments?: File[] | null;
};

export const buildMessageSchema = ({
  isUser,
  newAttachments,
  message,
  outputType,
}: BuildMessageSchema): Message & { id: string } => {
  const baseMessage = {
    user_id: "",
    assistant_id: "",
    organization_id: "",
    session_id: "",
    account_id: "",
  };
  if (isUser) {
    // Convert File[] to AttachmentMetadata[]
    const attachments = (newAttachments || []).map((file) => ({
      type: "file",
      name: file.name,
      mimetype: file.type,
      size: file.size,
    }));

    return {
      ...baseMessage,
      id: uuid(),
      sender: "user",
      input: {
        content: message || "",
      },
      output: null,
      attachments,
    };
  }

  if (outputType === "web_search_call") {
    return {
      ...baseMessage,
      id: uuid(),
      sender: "assistant",
      input: null,
      output: {
        id: uuid(),
        status: "completed",
        type: "web_search_call",
        action: {
          type: "search",
          query: "",
        },
      },
      attachments: [],
    } as Message<MessageOutputWebSearchCallType> & { id: string };
  }
  if (outputType === "file_search_call") {
    return {
      ...baseMessage,
      id: uuid(),
      sender: "assistant",
      input: null,
      attachments: [],
      output: {
        id: uuid(),
        status: "completed",
        type: "file_search_call",
        results: [], // results don't matter
      },
    } as Message<MessageOutputFileSearchCallType> & { id: string };
  }
  if (outputType === "function_call") {
    return {
      ...baseMessage,
      id: uuid(),
      sender: "assistant",
      input: null,
      attachments: [],
      output: {
        id: uuid(),
        type: "function_call",
        arguments: message,
        call_id: "",
        status: "completed",
      },
    } as Message<MessageOutputFunctionCallType> & { id: string };
  }
  return {
    ...baseMessage,
    id: uuid(),
    sender: "assistant",
    input: null,
    output: {
      id: uuid(),
      status: "completed",
      type: "message",
      content: [{ type: "output_text", text: message }],
    },
    attachments: [],
  };
};

const content = ["I am ready to begin.", "How would you like to be assisted?"];

export const messages: ListMessagesResponse[] = Array.from(
  { length: content.length },
  (_, i) =>
    buildMessageSchema({
      isUser: i % 2 === 0, // example: alternate user/assistant
      message: content[i],
      newAttachments: [], // or supply your File[] here
    })
);
